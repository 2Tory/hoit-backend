import { Logger } from '@nestjs/common';
import { ContentStatusEnum } from 'common-nestjs';
import { Observable } from 'rxjs';
import { DataSource } from 'typeorm';
import Content from '../src/modules/content/domain/content.entity';
import { connectTestDatabase } from './support/dashboard-test-db';
import {
  batchDate, date, deadline, gate, logicalSnapshot, makeBatch, pauseBeforeChartInsert,
  previousDate, readSnapshot, rejectHeatmapInsert, seedSnapshot, seedWork,
} from './support/dashboard-fixtures';

let observer: DataSource;
let writer: DataSource;
let other: DataSource;
const empty = { charts: [], heatmaps: [] };
const newSnapshot = (title: string) => ({
  charts: [{ part: 'engineering', inProgressCount: 1 }],
  heatmaps: [{ title, delayDay: 1 }],
});

beforeAll(async () => {
  observer = await connectTestDatabase(true);
  writer = await connectTestDatabase();
  other = await connectTestDatabase();
});

beforeEach(() => {
  jest.useFakeTimers({ doNotFake: ['nextTick', 'setImmediate', 'setTimeout',
    'clearTimeout', 'setInterval', 'clearInterval', 'hrtime', 'performance'] });
  jest.setSystemTime(new Date('2026-12-08T09:00:00+09:00'));
});

afterEach(async () => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  if (!observer?.isInitialized) return;
  if (writer) writer.subscribers.length = 0;
  if (other) other.subscribers.length = 0;
  await observer.query('DROP TRIGGER IF EXISTS dashboard_test_fail_insert');
  for (const table of ['TB_TASK_CHART', 'TB_DELAY_HEATMAP', 'TB_CONTENT', 'TB_TICKET', 'TB_WBS']) {
    await observer.query(`DELETE FROM ${table}`);
  }
});

afterAll(async () => {
  for (const source of [other, writer, observer]) {
    if (source?.isInitialized) await source.destroy();
  }
});

test('T01 aggregates eligible work and excludes the exact midnight deadline from heatmaps', async () => {
  await seedWork(observer, 'P1', 'late');
  await seedWork(observer, 'P1', 'due-at-midnight', { endDate: date });
  await seedWork(observer, 'P1', 'done', { status: ContentStatusEnum.DONE });
  await seedWork(observer, 'P1', 'deleted-ticket', { deletedTicket: true });
  await seedWork(observer, 'P1', 'deleted-content', { deletedContent: true });
  await seedWork(observer, 'P1', 'no-part', { part: null });
  await makeBatch(writer, ['P1']).service.getDelayHeatmapAndTaskChartCron();
  expect(logicalSnapshot(await readSnapshot(observer, 'P1'))).toEqual({
    charts: [{ part: 'engineering', inProgressCount: 2 }],
    heatmaps: [{ title: 'late', delayDay: 1 }],
  });
});

test('T02 replaces the same date on sequential runs and removes obsolete rows', async () => {
  const content = await seedWork(observer, 'P1', 'late');
  const { service } = makeBatch(writer, ['P1']);
  await service.getDelayHeatmapAndTaskChartCron();
  expect(logicalSnapshot(await readSnapshot(observer, 'P1'))).toEqual(newSnapshot('late'));
  await service.getDelayHeatmapAndTaskChartCron();
  expect(logicalSnapshot(await readSnapshot(observer, 'P1'))).toEqual(newSnapshot('late'));
  await observer.getRepository(Content).update(content.contentId, { status: ContentStatusEnum.DONE });
  await service.getDelayHeatmapAndTaskChartCron();
  expect(logicalSnapshot(await readSnapshot(observer, 'P1'))).toEqual(empty);
});

test('T03 rolls back both tables after a real MySQL heatmap INSERT failure', async () => {
  const before = await seedSnapshot(observer, 'P1');
  await seedWork(observer, 'P1', 'reject-heatmap');
  await rejectHeatmapInsert(observer);
  const errors = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
  await makeBatch(writer, ['P1']).service.getDelayHeatmapAndTaskChartCron();
  expect(errors.mock.calls.flat().some(message =>
    String(message).includes('dashboard test injected INSERT failure'),
  )).toBe(true);
  expect(await readSnapshot(observer, 'P1')).toEqual(before);
});

test('T04 skips the second session while the first is gated before chart INSERT', async () => {
  await seedWork(observer, 'P1', 'late');
  const first = makeBatch(writer, ['P1']);
  const second = makeBatch(other, ['P1']);
  const lockQueries = jest.spyOn(other.logger, 'logQuery');
  const a = pauseBeforeChartInsert(writer);
  const b = pauseBeforeChartInsert(other);
  const firstRun = first.service.getDelayHeatmapAndTaskChartCron();
  let secondRun: Promise<unknown>;
  let outcome: { entered: true } | { entered: false; result: unknown };
  try {
    await deadline(a.entered, 'first session enters chart INSERT');
    secondRun = second.service.getDelayHeatmapAndTaskChartCron();
    outcome = await deadline(Promise.race([
      b.entered.then(() => ({ entered: true as const })),
      secondRun.then(result => ({ entered: false as const, result })),
    ]), 'second session skips or enters chart INSERT');
    a.release();
    await deadline(firstRun, 'first session completes');
  } finally {
    a.release();
    b.release();
    await deadline(Promise.allSettled([firstRun, secondRun]), 'settle both batch runs');
  }
  expect({
    outcome, coreCalls: second.core.mock.calls.length,
    zeroWait: lockQueries.mock.calls.some(([sql, parameters]) =>
      /\bGET_LOCK\s*\([^)]*,\s*0\s*\)/i.test(sql) ||
      (/\bGET_LOCK\s*\([^)]*,\s*\?\s*\)/i.test(sql) &&
        parameters?.[parameters.length - 1] === 0),
    ),
    snapshot: logicalSnapshot(await readSnapshot(observer, 'P1')),
  }).toEqual({
    outcome: { entered: false, result: expect.objectContaining({ status: 'SKIPPED' }) },
    coreCalls: 0,
    zeroWait: true,
    snapshot: newSnapshot('late'),
  });
});

test('T05 commits A and C while restoring B after its INSERT failure', async () => {
  const oldB = await seedSnapshot(observer, 'B');
  await seedSnapshot(observer, 'C');
  await seedWork(observer, 'A', 'new-a');
  await seedWork(observer, 'B', 'reject-heatmap');
  await seedWork(observer, 'C', 'new-c');
  await rejectHeatmapInsert(observer);
  const result: unknown = await makeBatch(writer, ['A', 'B', 'C']).service.getDelayHeatmapAndTaskChartCron();
  expect({
    a: logicalSnapshot(await readSnapshot(observer, 'A')),
    b: await readSnapshot(observer, 'B'),
    c: logicalSnapshot(await readSnapshot(observer, 'C')),
    result,
  }).toEqual({
    a: newSnapshot('new-a'), b: oldB, c: newSnapshot('new-c'),
    result: {
      status: 'PARTIAL_FAILURE', date: batchDate, totalProjects: 3,
      successfulProjects: 2, failedProjects: 1, failedProjectUids: ['B'],
    },
  });
});


test('T06 reports FAILED with every failed project when none succeeds', async () => {
  await seedWork(observer, 'B', 'reject-heatmap');
  await seedWork(observer, 'C', 'reject-heatmap');
  await rejectHeatmapInsert(observer);
  const result: unknown = await makeBatch(writer, ['B', 'C']).service.getDelayHeatmapAndTaskChartCron();
  expect(result).toEqual({
    status: 'FAILED', date: batchDate, totalProjects: 2,
    successfulProjects: 0, failedProjects: 2, failedProjectUids: ['B', 'C'],
  });
});

test('T07 preserves other projects and dates', async () => {
  await seedSnapshot(observer, 'P1');
  const otherDate = await seedSnapshot(observer, 'P1', previousDate);
  const otherProject = await seedSnapshot(observer, 'P2');
  await seedWork(observer, 'P1', 'late');
  await makeBatch(writer, ['P1']).service.getDelayHeatmapAndTaskChartCron();
  expect(logicalSnapshot(await readSnapshot(observer, 'P1'))).toEqual(newSnapshot('late'));
  expect(await readSnapshot(observer, 'P1', previousDate)).toEqual(otherDate);
  expect(await readSnapshot(observer, 'P2')).toEqual(otherProject);
});

test('T08 empties obsolete rows when no source exists and leaves rows if no project is selected', async () => {
  const before = await seedSnapshot(observer, 'P1');
  await makeBatch(writer, []).service.getDelayHeatmapAndTaskChartCron();
  expect(await readSnapshot(observer, 'P1')).toEqual(before);
  await makeBatch(writer, ['P1']).service.getDelayHeatmapAndTaskChartCron();
  expect(logicalSnapshot(await readSnapshot(observer, 'P1'))).toEqual(empty);
});

test.each([false, true])('T09 releases the lock on the same live session (batch error: %s)', async fail => {
  const singleSession = await connectTestDatabase(false, 1);
  const ready = gate();
  const resume = gate();
  let run: Promise<unknown>;
  try {
    const connectionId = async (source: DataSource) =>
      Number((await source.query('SELECT CONNECTION_ID() AS id'))[0].id);
    const originalId = await connectionId(singleSession);
    expect(await connectionId(other)).not.toBe(originalId);

    const first = makeBatch(singleSession, []);
    const second = makeBatch(other, []);
    // Keep the first call inside the Core subscription until B has tried.
    first.core.mockImplementation(() => new Observable(subscriber => {
      ready.release();
      void deadline(resume.promise, 'resume the Core request').then(() => {
        if (fail) subscriber.error(new Error('temporary Core failure'));
        else {
          subscriber.next([]);
          subscriber.complete();
        }
      }, error => subscriber.error(error));
    }));

    run = first.service.getDelayHeatmapAndTaskChartCron();
    await deadline(ready.promise, 'first Core subscription');
    const whileActive: unknown = await deadline(
      second.service.getDelayHeatmapAndTaskChartCron(), 'second session skips',
    );
    resume.release();
    const firstResult = await deadline(run, 'first batch finishes');
    // Pool size one yields the same physical server session before and after the batch.
    expect(await connectionId(singleSession)).toBe(originalId);
    const nextRun: unknown = await second.service.getDelayHeatmapAndTaskChartCron();
    expect({ whileActive, firstResult, nextRun }).toEqual({
      whileActive: expect.objectContaining({ status: 'SKIPPED' }),
      firstResult: expect.objectContaining({ status: fail ? 'FAILED' : 'SUCCESS' }),
      nextRun: expect.objectContaining({ status: 'SUCCESS' }),
    });
  } finally {
    resume.release();
    try {
      if (run) await deadline(Promise.allSettled([run]), 'settle first batch');
    } finally {
      await singleSession.destroy();
    }
  }
});

test('a RELEASE_LOCK query error discards the physical session and frees the real lock', async () => {
  const owner = await connectTestDatabase(false, 1);
  const probe = other.createQueryRunner();
  let probeOwnsLock = false;
  let lockName: string | undefined;
  try {
    const [{ id: originalId }] = await owner.query('SELECT CONNECTION_ID() AS id');
    const runner = owner.createQueryRunner();
    const originalQuery = runner.query.bind(runner);
    jest.spyOn(owner, 'createQueryRunner').mockReturnValueOnce(runner);
    jest.spyOn(runner, 'query').mockImplementation((sql, parameters) => {
      if (sql.includes('RELEASE_LOCK')) {
        lockName = parameters[0];
        return Promise.reject(new Error('test-only unlock query failure'));
      }
      return originalQuery(sql, parameters);
    });

    const result = await makeBatch(owner, []).service.getDelayHeatmapAndTaskChartCron();
    expect(result).toMatchObject({ status: 'FAILED', batchError: 'LOCK_RELEASE' });
    expect(lockName).toBeDefined();
    const [{ id: replacementId }] = await owner.query('SELECT CONNECTION_ID() AS id');
    expect(replacementId).not.toBe(originalId);
    const [{ acquired }] = await probe.query('SELECT GET_LOCK(?, 3) AS acquired', [lockName]);
    probeOwnsLock = Number(acquired) === 1;
    expect(Number(acquired)).toBe(1);
  } finally {
    try {
      if (probeOwnsLock) await probe.query('SELECT RELEASE_LOCK(?)', [lockName]);
    } finally {
      await probe.release();
      await owner.destroy();
    }
  }
});
