import { ClientProxy } from '@nestjs/microservices';
import { from, throwError } from 'rxjs';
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

function coreFailureService() {
  const scheduler = new SchedulerRegistry();
  const client = { send: () => throwError(() => new Error('private SQL diagnostic')) };
  const service = new DashboardService(
    undefined, undefined, client as unknown as ClientProxy,
    undefined, undefined, undefined, undefined, scheduler, undefined,
  );
  scheduler.deleteCronJob('delayHeatmapAndTaskChart');
  return service;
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
  // Structural double keeps the test compilable against the current Promise<void>.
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
