import { ClientProxy } from '@nestjs/microservices';
import { SchedulerRegistry } from '@nestjs/schedule';
import { of } from 'rxjs';
import { DataSource } from 'typeorm';
import { ContentStatusEnum } from 'common-nestjs';
import Content from '../../src/modules/content/domain/content.entity';
import ContentRepository from '../../src/modules/content/repository/content.repository';
import DelayHeatmap from '../../src/modules/dashboard/domain/delayheatmap.entity';
import TaskChart from '../../src/modules/dashboard/domain/taskchart.entity';
import DelayHeatmapRepository from '../../src/modules/dashboard/repository/delayheatmap.repository';
import TaskChartRepository from '../../src/modules/dashboard/repository/taskchart.repository';
import DashboardService from '../../src/modules/dashboard/service/dashboard.service';
import Ticket from '../../src/modules/ticket/domain/ticket.entity';
import TicketRepository from '../../src/modules/ticket/repository/ticket.repository';
import Wbs from '../../src/modules/wbs/domain/wbs.entity';

export const date = new Date('2026-12-08T00:00:00+09:00');
export const previousDate = new Date('2026-12-07T00:00:00+09:00');
export const batchDate = '2026-12-08';

export function makeBatch(source: DataSource, projectUids: string[]) {
  const core = jest.fn(() => of(projectUids.map(projectUid => ({ projectUid }))));
  const scheduler = new SchedulerRegistry();
  const service = new DashboardService(
    undefined,
    undefined,
    { send: core } as unknown as ClientProxy,
    source.getRepository(Content) as ContentRepository,
    source.getRepository(DelayHeatmap) as DelayHeatmapRepository,
    source.getRepository(TaskChart) as TaskChartRepository,
    undefined,
    scheduler,
    source.getRepository(Ticket) as TicketRepository,
    source,
  );
  scheduler.deleteCronJob('delayHeatmapAndTaskChart');
  return { service, core };
}

export async function seedWork(
  source: DataSource,
  projectUid: string,
  title: string,
  options: {
    endDate?: Date;
    status?: ContentStatusEnum;
    part?: string | null;
    deletedTicket?: boolean;
    deletedContent?: boolean;
  } = {},
) {
  const owner = { projectUid, createrUid: 'creator', createrName: 'Creator' };
  const wbs = await source.getRepository(Wbs).save(owner);
  const ticket = await source.getRepository(Ticket).save({
    ...owner, wbs, title, order: 1,
    part: options.part === undefined ? 'engineering' : options.part,
    isDeleted: options.deletedTicket ?? false,
  });
  return source.getRepository(Content).save({
    ...owner, ticket, title,
    endDate: options.endDate ?? previousDate,
    status: options.status ?? ContentStatusEnum.IN_PROGRESS,
    isDeleted: options.deletedContent ?? false,
  });
}

export async function seedSnapshot(source: DataSource, projectUid: string, snapshotDate = date) {
  await source.getRepository(TaskChart).save({
    projectUid, date: snapshotDate, part: 'old', inProgressCount: 99,
  });
  await source.getRepository(DelayHeatmap).save({
    projectUid, date: snapshotDate, part: 'old', title: 'old', delayDay: 99,
  });
  return readSnapshot(source, projectUid, snapshotDate);
}

export async function readSnapshot(source: DataSource, projectUid: string, snapshotDate = date) {
  const where = { projectUid, date: snapshotDate };
  return {
    charts: await source.getRepository(TaskChart).find({ where, order: { taskChartId: 'ASC' } }),
    heatmaps: await source.getRepository(DelayHeatmap).find({ where, order: { delayHeatmapId: 'ASC' } }),
  };
}

export function logicalSnapshot(snapshot: Awaited<ReturnType<typeof readSnapshot>>) {
  return {
    charts: snapshot.charts.map(({ part, inProgressCount }) => ({ part, inProgressCount })),
    heatmaps: snapshot.heatmaps.map(({ title, delayDay }) => ({ title, delayDay })),
  };
}

export async function rejectHeatmapInsert(source: DataSource) {
  await source.query(`
    CREATE TRIGGER dashboard_test_fail_insert BEFORE INSERT ON TB_DELAY_HEATMAP
    FOR EACH ROW
    BEGIN
      IF NEW.title = 'reject-heatmap' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'dashboard test injected INSERT failure';
      END IF;
    END
  `);
}

export function gate() {
  let release: () => void;
  const promise = new Promise<void>(resolve => { release = resolve; });
  return { promise, release };
}

export async function deadline<T>(promise: Promise<T>, description: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`Timed out: ${description}`)), 3000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

export function pauseBeforeChartInsert(source: DataSource) {
  const entered = gate();
  const resume = gate();
  source.subscribers.push({
    listenTo: () => TaskChart,
    beforeInsert: async () => {
      entered.release();
      await deadline(resume.promise, 'release chart INSERT');
    },
  });
  return { entered: entered.promise, release: resume.release };
}
