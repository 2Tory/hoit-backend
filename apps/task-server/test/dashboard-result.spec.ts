import { ClientProxy } from '@nestjs/microservices';
import { from, throwError } from 'rxjs';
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
  const runner = {
    connect: jest.fn().mockResolvedValue(connection),
    query: jest.fn(async (sql: string) => sql.includes('GET_LOCK') ? [{ acquired: 1 }] : [{ released: 1 }]),
    release: jest.fn().mockResolvedValue(undefined),
    startTransaction: jest.fn().mockResolvedValue(undefined),
    commitTransaction: jest.fn().mockResolvedValue(undefined),
    rollbackTransaction: jest.fn().mockResolvedValue(undefined),
    isTransactionActive: false,
    manager: { getRepository: jest.fn() },
  };
  const dataSource = { createQueryRunner: jest.fn(() => runner) } as unknown as DataSource;
  const service = new DashboardService(
    undefined, undefined, client as unknown as ClientProxy,
    undefined, undefined, undefined, undefined, scheduler, undefined, dataSource,
  );
  scheduler.deleteCronJob('delayHeatmapAndTaskChart');
  return { service, runner, connection };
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
  const { service, runner, connection } = mockBatch(client);
  runner.query.mockResolvedValueOnce([{ acquired: null }]);

  await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({
    status: 'FAILED', batchError: 'LOCK_ACQUISITION', totalProjects: 0,
  });
  expect(client.send).not.toHaveBeenCalled();
  expect(runner.startTransaction).not.toHaveBeenCalled();
  expect(runner.query).toHaveBeenCalledTimes(1);
  expect(runner.release).toHaveBeenCalledTimes(1);
  expect(connection.destroy).not.toHaveBeenCalled();
});

test('uncertain GET_LOCK query failure discards the physical connection', async () => {
  const client = { send: jest.fn() };
  const { service, runner, connection } = mockBatch(client);
  runner.query.mockRejectedValueOnce(new Error('private SQL diagnostic'));

  const result = await service.getDelayHeatmapAndTaskChartCron();
  expect(result).toMatchObject({ status: 'FAILED', batchError: 'LOCK_ACQUISITION' });
  expect(JSON.stringify(result)).not.toContain('private SQL diagnostic');
  expect(client.send).not.toHaveBeenCalled();
  expect(runner.query).toHaveBeenCalledTimes(1);
  expect(connection.destroy).toHaveBeenCalledTimes(1);
  expect(runner.release).not.toHaveBeenCalled();
});

test('a competing lock skips without Core lookup or DB writes', async () => {
  const client = { send: jest.fn() };
  const { service, runner } = mockBatch(client);
  runner.query.mockResolvedValueOnce([{ acquired: 0 }]);

  await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({
    status: 'SKIPPED', totalProjects: 0, failedProjects: 0, successfulProjects: 0,
  });
  expect(client.send).not.toHaveBeenCalled();
  expect(runner.startTransaction).not.toHaveBeenCalled();
  expect(runner.manager.getRepository).not.toHaveBeenCalled();
  expect(runner.query).toHaveBeenCalledTimes(1);
  expect(runner.release).toHaveBeenCalledTimes(1);
});

test('rollback failure stops before the next project and discards the session', async () => {
  const client = { send: jest.fn(() => from(Promise.resolve([{ projectUid: 'A' }, { projectUid: 'B' }]))) };
  const { service, runner, connection } = mockBatch(client);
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
  expect(runner.query).toHaveBeenCalledTimes(1);
  expect(connection.destroy).toHaveBeenCalledTimes(1);
  expect(runner.release).not.toHaveBeenCalled();
});

test.each([0, null])('unconfirmed RELEASE_LOCK (%s) discards the session', async released => {
  const client = { send: jest.fn(() => from(Promise.resolve([]))) };
  const { service, runner, connection } = mockBatch(client);
  runner.query.mockResolvedValueOnce([{ acquired: 1 }]).mockResolvedValueOnce([{ released }]);

  await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({
    status: 'FAILED', batchError: 'LOCK_RELEASE',
  });
  expect(connection.destroy).toHaveBeenCalledTimes(1);
  expect(runner.release).not.toHaveBeenCalled();
});

test('RELEASE_LOCK SQL failure discards the session and reports the cleanup stage', async () => {
  const client = { send: jest.fn(() => from(Promise.resolve([]))) };
  const { service, runner, connection } = mockBatch(client);
  runner.query.mockResolvedValueOnce([{ acquired: 1 }]).mockRejectedValueOnce(new Error('unlock query failed'));

  await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({
    status: 'FAILED', batchError: 'LOCK_RELEASE',
  });
  expect(connection.destroy).toHaveBeenCalledTimes(1);
  expect(runner.release).not.toHaveBeenCalled();
});

test('pool return failure is reported separately from successful unlock', async () => {
  const client = { send: jest.fn(() => from(Promise.resolve([]))) };
  const { service, runner, connection } = mockBatch(client);
  runner.release.mockRejectedValueOnce(new Error('pool return failed'));

  await expect(service.getDelayHeatmapAndTaskChartCron()).resolves.toMatchObject({
    status: 'FAILED', batchError: 'CONNECTION_RELEASE',
  });
  expect(runner.query).toHaveBeenCalledTimes(2);
  expect(connection.destroy).toHaveBeenCalledTimes(1);
});
