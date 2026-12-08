import { BadGatewayException, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { CronJob } from 'cron';
import { EMPTY, from, of, throwError } from 'rxjs';
import { DataSource } from 'typeorm';
import { SchedulerRegistry } from '@nestjs/schedule';
import GatewayDashboardController from '../../gateway-server/src/modules/dashboard/controller/dashboard.controller';
import TaskDashboardController from '../src/modules/dashboard/controller/dashboard.controller';
import DashboardService from '../src/modules/dashboard/service/dashboard.service';
import { DashboardBatchResult } from './support/dashboard-result';

const batchResult: DashboardBatchResult = {
  status: 'PARTIAL_FAILURE',
  date: '2026-12-08',
  totalProjects: 3,
  successfulProjects: 2,
  failedProjects: 1,
  failedProjectUids: ['B'],
};

function mockBatch(client: { send: jest.Mock }) {
  const scheduler = new SchedulerRegistry();
  const connection = { destroy: jest.fn() };
  const lockQuery = jest.fn<Promise<unknown[]>, [sql: string, parameters: unknown[]]>(
    async sql => sql.includes('GET_LOCK') ? [{ acquired: 1 }] : [{ released: 1 }],
  );
  const runner = {
    connect: jest.fn().mockResolvedValue(connection),
    query: jest.fn(async (sql: string, parameters?: unknown[]) => {
      if (sql.includes('DATABASE()')) return [{ schemaName: 'dashboard_test' }];
      if (/GET_LOCK|RELEASE_LOCK/.test(sql)) return lockQuery(sql, parameters);
      throw new Error('Unexpected mock SQL');
    }),
    release: jest.fn().mockResolvedValue(undefined),
    startTransaction: jest.fn().mockResolvedValue(undefined),
    commitTransaction: jest.fn().mockResolvedValue(undefined),
    rollbackTransaction: jest.fn().mockResolvedValue(undefined),
    isTransactionActive: false,
    manager: { getRepository: jest.fn() },
  };
  const dataSource = {
    createQueryRunner: jest.fn(() => runner),
  } as unknown as DataSource;
  const service = new DashboardService(
    undefined, undefined, client as unknown as ClientProxy,
    undefined, undefined, undefined, undefined, scheduler, undefined, dataSource,
  );
  scheduler.deleteCronJob('delayHeatmapAndTaskChart');
  return { service, runner, connection, lockQuery };
}

function coreFailureService() {
  return mockBatch({ send: jest.fn(() => throwError(() => new Error('private SQL diagnostic'))) }).service;
}

test('T06 service reports a batch-level failure without exposing the error', async () => {
  const task = new TaskDashboardController(coreFailureService());
  const result: unknown = await task.getDelayHeatmapAndTaskChartCron();
  expect(result).toMatchObject({
    status: 'FAILED',
    date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    totalProjects: 0, successfulProjects: 0, failedProjects: 0, failedProjectUids: [],
  });
  expect(JSON.stringify(result)).not.toContain('private SQL diagnostic');
});

test('T06 Task TCP controller forwards the service result', async () => {
  const service = { getDelayHeatmapAndTaskChartCron: jest.fn().mockResolvedValue(batchResult) };
  const task = new TaskDashboardController(service as unknown as DashboardService);
  expect(await task.getDelayHeatmapAndTaskChartCron()).toEqual(batchResult);
});

test('T06 Gateway preserves the Task result within the common HTTP response', async () => {
  const service = { getDelayHeatmapAndTaskChartCron: jest.fn().mockResolvedValue(batchResult) };
  const task = new TaskDashboardController(service as unknown as DashboardService);
  const send = jest.fn(() => from(task.getDelayHeatmapAndTaskChartCron()));
  const gateway = new GatewayDashboardController({ send } as unknown as ClientProxy);
  expect(await gateway.getTaskChartCron()).toMatchObject({
    data: batchResult,
    statusCode: expect.any(Number),
    message: expect.any(String),
  });
  expect(send).toHaveBeenCalledWith('dashboard.cron.delayheatmap.taskchart', {});
});

test('GET_LOCK NULL is a batch failure before Core lookup or transaction', async () => {
  const client = { send: jest.fn() };
  const { service, runner, connection, lockQuery } = mockBatch(client);
  lockQuery.mockResolvedValueOnce([{ acquired: null }]);

  await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({
    status: 'FAILED', batchError: 'LOCK_ACQUISITION', totalProjects: 0,
  });
  expect(client.send).not.toHaveBeenCalled();
  expect(runner.startTransaction).not.toHaveBeenCalled();
  expect(lockQuery).toHaveBeenCalledTimes(1);
  expect(runner.query).toHaveBeenCalledTimes(2);
  expect(runner.release).toHaveBeenCalledTimes(1);
  expect(connection.destroy).not.toHaveBeenCalled();
});

test('uncertain GET_LOCK query failure discards the physical connection', async () => {
  const client = { send: jest.fn() };
  const { service, runner, connection, lockQuery } = mockBatch(client);
  lockQuery.mockRejectedValueOnce(new Error('private SQL diagnostic'));

  const result = await service.getDelayHeatmapAndTaskChartCron();
  expect(result).toMatchObject({ status: 'FAILED', batchError: 'LOCK_ACQUISITION' });
  expect(JSON.stringify(result)).not.toContain('private SQL diagnostic');
  expect(client.send).not.toHaveBeenCalled();
  expect(lockQuery).toHaveBeenCalledTimes(1);
  expect(runner.query).toHaveBeenCalledTimes(2);
  expect(connection.destroy).toHaveBeenCalledTimes(1);
  expect(runner.release).not.toHaveBeenCalled();
});

test('a competing lock skips without Core lookup or DB writes', async () => {
  const client = { send: jest.fn() };
  const { service, runner, lockQuery } = mockBatch(client);
  lockQuery.mockResolvedValueOnce([{ acquired: 0 }]);

  await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({
    status: 'SKIPPED', totalProjects: 0, failedProjects: 0, successfulProjects: 0,
  });
  expect(client.send).not.toHaveBeenCalled();
  expect(runner.startTransaction).not.toHaveBeenCalled();
  expect(runner.manager.getRepository).not.toHaveBeenCalled();
  expect(lockQuery).toHaveBeenCalledTimes(1);
  expect(runner.query).toHaveBeenCalledTimes(2);
  expect(runner.release).toHaveBeenCalledTimes(1);
});

test('rollback failure stops before the next project and discards the session', async () => {
  const client = { send: jest.fn(() => from(Promise.resolve([{ projectUid: 'A' }, { projectUid: 'B' }]))) };
  const { service, runner, connection, lockQuery } = mockBatch(client);
  runner.manager.getRepository.mockReturnValue({
    delete: jest.fn().mockRejectedValue(new Error('write failed')),
  });
  runner.rollbackTransaction.mockRejectedValueOnce(new Error('rollback failed'));

  await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({
    status: 'FAILED', batchError: 'PROJECT_TRANSACTION', totalProjects: 2,
    failedProjects: 1, failedProjectUids: ['A'], successfulProjects: 0, unprocessedProjects: 1,
  });
  expect(runner.startTransaction).toHaveBeenCalledTimes(1);
  expect(runner.rollbackTransaction).toHaveBeenCalledTimes(1);
  expect(lockQuery).toHaveBeenCalledTimes(1);
  expect(runner.query).toHaveBeenCalledTimes(2);
  expect(connection.destroy).toHaveBeenCalledTimes(1);
  expect(runner.release).not.toHaveBeenCalled();
});

test.each([0, null])('unconfirmed RELEASE_LOCK (%s) discards the session', async released => {
  const client = { send: jest.fn(() => from(Promise.resolve([]))) };
  const { service, runner, connection, lockQuery } = mockBatch(client);
  lockQuery.mockResolvedValueOnce([{ acquired: 1 }]).mockResolvedValueOnce([{ released }]);

  await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({
    status: 'FAILED', batchError: 'LOCK_RELEASE',
  });
  expect(connection.destroy).toHaveBeenCalledTimes(1);
  expect(runner.release).not.toHaveBeenCalled();
});

test('RELEASE_LOCK SQL failure discards the session and reports the cleanup stage', async () => {
  const client = { send: jest.fn(() => from(Promise.resolve([]))) };
  const { service, runner, connection, lockQuery } = mockBatch(client);
  lockQuery.mockResolvedValueOnce([{ acquired: 1 }]).mockRejectedValueOnce(new Error('unlock query failed'));

  await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({
    status: 'FAILED', batchError: 'LOCK_RELEASE',
  });
  expect(connection.destroy).toHaveBeenCalledTimes(1);
  expect(runner.release).not.toHaveBeenCalled();
});

test('pool return failure is reported separately from successful unlock', async () => {
  const client = { send: jest.fn(() => from(Promise.resolve([]))) };
  const { service, runner, connection, lockQuery } = mockBatch(client);
  runner.release.mockRejectedValueOnce(new Error('pool return failed'));

  await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({
    status: 'FAILED', batchError: 'CONNECTION_RELEASE',
  });
  expect(lockQuery).toHaveBeenCalledTimes(2);
  expect(runner.query).toHaveBeenCalledTimes(3);
  expect(connection.destroy).toHaveBeenCalledTimes(1);
});

test.each([EMPTY, of(undefined)])('Gateway returns the existing HTTP 200 body for a legacy Task response', async response$ => {
  const gateway = new GatewayDashboardController({ send: () => response$ } as unknown as ClientProxy);
  expect(JSON.parse(JSON.stringify(await gateway.getTaskChartCron()))).toEqual({
    statusCode: 200,
    message: '지연 히트맵, 업무 영역 차트 cron 성공',
  });
});

test.each([
  ['SUCCESS', '지연 히트맵, 업무 영역 차트 집계 완료', 1, 1, 0, [], {}],
  ['PARTIAL_FAILURE', '일부 프로젝트 통계 집계 실패', 3, 2, 1, ['B'], {}],
  ['FAILED', '통계 집계 실패', 3, 1, 0, [], {
    batchError: 'PROJECT_COMMIT_UNKNOWN', commitUnknownCount: 1,
    commitUnknownProjectUids: ['B'], unprocessedProjects: 1,
  }],
  ['SKIPPED', '이미 통계 집계가 실행 중입니다.', 0, 0, 0, [], {}],
])('Gateway returns the %s result with HTTP 200', async (
  status, message, totalProjects, successfulProjects, failedProjects, failedProjectUids, additional,
) => {
  const data = {
    status, date: batchResult.date, totalProjects, successfulProjects,
    failedProjects, failedProjectUids, ...additional,
  };
  const gateway = new GatewayDashboardController({ send: () => of(data) } as unknown as ClientProxy);
  await expect(gateway.getTaskChartCron()).resolves.toMatchObject({ statusCode: 200, message, data });
});

test.each([
  null,
  '',
  {},
  { ...batchResult, status: 'UNKNOWN' },
  { ...batchResult, totalProjects: 5 },
  { ...batchResult, batchError: 'private SQL diagnostic' },
])('Gateway rejects malformed Task results (%p)', async value => {
  const gateway = new GatewayDashboardController({ send: () => of(value) } as unknown as ClientProxy);
  await expect(gateway.getTaskChartCron()).rejects.toBeInstanceOf(BadGatewayException);
});

test.each([1, '1'])('GET_LOCK %p starts the Core lookup and unlocks with the same key', async acquired => {
  const client = { send: jest.fn(() => of([])) };
  const { service, runner, connection, lockQuery } = mockBatch(client);
  lockQuery.mockResolvedValueOnce([{ acquired }]).mockResolvedValueOnce([{ released: '1' }]);
  await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({ status: 'SUCCESS' });
  expect(client.send).toHaveBeenCalledTimes(1);
  const [[acquireSql, [acquireKey]], [releaseSql, [releaseKey]]] = lockQuery.mock.calls;
  expect(acquireSql).toContain('GET_LOCK');
  expect(releaseSql).toContain('RELEASE_LOCK');
  expect(releaseKey).toBe(acquireKey);
  expect(runner.release).toHaveBeenCalledTimes(1);
  expect(connection.destroy).not.toHaveBeenCalled();
});

test('string GET_LOCK zero skips without touching Core', async () => {
  const client = { send: jest.fn() };
  const { service, runner, connection, lockQuery } = mockBatch(client);
  lockQuery.mockResolvedValueOnce([{ acquired: '0' }]);
  await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({ status: 'SKIPPED' });
  expect(client.send).not.toHaveBeenCalled();
  expect(lockQuery).toHaveBeenCalledTimes(1);
  expect(runner.query).toHaveBeenCalledTimes(2);
  expect(runner.release).toHaveBeenCalledTimes(1);
  expect(connection.destroy).not.toHaveBeenCalled();
});

test.each([
  { rows: [] },
  { rows: [{ acquired: 2 }] },
  { rows: [{ acquired: 'NULL' }] },
  { rows: [{ acquired: true }] },
])('unexpected GET_LOCK response discards the session (%p)', async ({ rows }) => {
  const client = { send: jest.fn() };
  const { service, runner, connection, lockQuery } = mockBatch(client);
  lockQuery.mockResolvedValueOnce(rows);
  await expect(service.getDelayHeatmapAndTaskChartCron())
    .resolves.toMatchObject({ status: 'FAILED', batchError: 'LOCK_ACQUISITION' });
  expect(client.send).not.toHaveBeenCalled();
  expect(lockQuery).toHaveBeenCalledTimes(1);
  expect(runner.query).toHaveBeenCalledTimes(2);
  expect(connection.destroy).toHaveBeenCalledTimes(1);
  expect(runner.release).not.toHaveBeenCalled();
});

test('Cron handles a rejected batch callback and logs only the stable error code', async () => {
  const callbacks = jest.spyOn(CronJob.prototype, 'addCallback');
  const errors = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  try {
    const { service } = mockBatch({ send: jest.fn() });
    const batch = jest.spyOn(service, 'getDelayHeatmapAndTaskChartCron')
      .mockRejectedValue(new Error('private SQL diagnostic'));
    const [[callback]] = callbacks.mock.calls;
    await expect(Promise.resolve(callback.call(undefined))).resolves.toBeUndefined();
    expect(batch).toHaveBeenCalledTimes(1);
    expect(errors.mock.calls).toEqual([['Dashboard batch CRON_CALLBACK_REJECTED']]);
  } finally {
    callbacks.mockRestore();
    errors.mockRestore();
  }
});

test('batch logs keep the stage and counts without error messages or project identifiers', async () => {
  const client = { send: jest.fn(() => of([{ projectUid: 'private-project-uid' }])) };
  const { service, runner } = mockBatch(client);
  runner.manager.getRepository.mockReturnValue({
    delete: jest.fn().mockRejectedValue(new Error('private SQL diagnostic')),
  });
  const errors = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  const logs = jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
  try {
    await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({
      status: 'FAILED', totalProjects: 1, failedProjects: 1,
    });
    expect(errors.mock.calls).toEqual([['Dashboard batch PROJECT_ROLLED_BACK']]);
    expect(logs.mock.calls).toEqual([[expect.objectContaining({
      event: 'DASHBOARD_BATCH_RESULT', totalProjects: 1, failedProjects: 1,
    })]]);
    expect(JSON.stringify([errors.mock.calls, logs.mock.calls])).not.toMatch(/private SQL diagnostic|private-project-uid/);
  } finally {
    errors.mockRestore();
    logs.mockRestore();
  }
});
