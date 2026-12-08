import { createHash } from 'node:crypto';

// ** Nest Imports
import { Inject, Injectable, Logger, forwardRef } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { SchedulerRegistry } from '@nestjs/schedule';
import { CronJob } from 'cron';
import _ from 'lodash';
import {
  ContentStatusEnum,
  User,
  WorkerStatisticsDataDto,
  StatusStatisticsDataDto,
  PartStatisticsDataDto,
  NotFoundException,
  HistoryStatusEnum,
  TaskRiskAnalysisDto,
  TaskDistributionDataDto,
  AverageStayTimeDataDto,
  DelayHeatmapDto,
  DelayHeatmapDataDto,
  DelayHeatmapDataGroupDto,
  TaskChartDto,
  TaskChartDataDto,
  DelayReasonDto,
  ContentDelayEnum,
  DelayHeatmapResultDto,
  DashboardBatchResult,
} from 'common-nestjs';
import { DataSource, EntityManager, QueryRunner, Not, IsNull, LessThan } from 'typeorm';
import { InjectDataSource } from '@nestjs/typeorm';
import type { PoolConnection } from 'mysql2';
import Content from '../../content/domain/content.entity';
import TaskChart from '../domain/taskchart.entity';
import DelayHeatmap from '../domain/delayheatmap.entity';

// ** Custom Module Imports
import ContentService from '../../content/service/content.service';
import AverageStayTimeRepository from '../repository/average.stay.time.repository';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import ContentRepository from '../../content/repository/content.repository';
import DelayHeatmapRepository from '../repository/delayheatmap.repository';
import TaskChartRepository from '../repository/taskchart.repository';
import HistoryService from '../../history/service/history.service';
import TicketRepository from '../../ticket/repository/ticket.repository';

// dayjs 플러그인 확장
dayjs.extend(utc);
dayjs.extend(timezone);

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  constructor(
    @Inject(forwardRef(() => ContentService))
    private readonly contentService: ContentService,
    private readonly averageStayTimeRepository: AverageStayTimeRepository,
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
    private readonly contentRepository: ContentRepository,
    private readonly delayHeatmapRepository: DelayHeatmapRepository,
    private readonly taskChartRepository: TaskChartRepository,
    private readonly historyService: HistoryService,
    private readonly schedulerRegistry: SchedulerRegistry,
    private readonly ticketRepository: TicketRepository,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {
    // 수동으로 Cron 작업 등록
    this.registerCronJobs();
  }

  /**
   * Cron 작업을 수동으로 등록
   */
  private registerCronJobs(): void {
    // 지연 히트맵, 업무 영역 차트 cron 등록
    const delayHeatmapCronJob = new CronJob(
      '0 9 * * *',
      async () => {
        try {
          await this.getDelayHeatmapAndTaskChartCron();
        } catch {
          this.logger.error('Dashboard batch CRON_CALLBACK_REJECTED');
        }
      },
      null, // onComplete (선택사항)
      true, // start: 즉시 시작
      'Asia/Seoul', // timezone
    );

    this.schedulerRegistry.addCronJob(
      'delayHeatmapAndTaskChart',
      delayHeatmapCronJob as any,
    );

    this.logger.log(
      `[DashboardService] ✅ Cron 작업 수동 등록 완료: delayHeatmapAndTaskChart (0 9 * * *, Asia/Seoul)`,
    );

    // 등록된 모든 크론 잡 확인
    const jobs = this.schedulerRegistry.getCronJobs();
    this.logger.log('--- 등록된 크론 잡 목록 ---');
    jobs.forEach((value, key, map) => {
      this.logger.log(
        `Cron Job Name: ${key} -> ${value.lastExecution?.toISOString()}`,
      );
    });
    this.logger.log('-------------------------');
  }

  /**
   * 멤버별 작업량 통계 조회
   * @param projectUid 프로젝트 UID
   * @returns 멤버별 작업량 통계 데이터
   */
  async getWorkerStatistics(
    user: User,
    projectUid: string,
  ): Promise<WorkerStatisticsDataDto> {
    // workerUid가 있는 콘텐츠만 조회
    const assignedContents = await this.contentRepository.find({
      where: {
        projectUid,
        isDeleted: false,
        workerUid: Not(IsNull()),
        workerName: Not(IsNull()),
        ticket: {
          isDeleted: false,
        },
      },
      relations: ['ticket'],
    });

    if (!assignedContents || assignedContents.length === 0) {
      return {
        totalProjectTasks: 0,
        totalProjectCompletedTasks: 0,
        workerStatisticsList: [],
      };
    }

    const workerStats = assignedContents.reduce((acc, content) => {
      if (!acc[content.workerUid]) {
        acc[content.workerUid] = {
          workerUid: content.workerUid,
          workerName: content.workerName,
          total: 0,
          completed: 0,
        };
      }

      acc[content.workerUid].total++;
      if (
        content.status === ContentStatusEnum.DONE ||
        content.status === ContentStatusEnum.COMPLETE
      ) {
        acc[content.workerUid].completed++;
      }

      return acc;
    }, {});

    // 전체 프로젝트 통계 계산
    const totalProjectTasks = assignedContents.length;
    const totalProjectCompletedTasks = assignedContents.filter(
      (content) =>
        content.status === ContentStatusEnum.DONE ||
        content.status === ContentStatusEnum.COMPLETE,
    ).length;

    const workerStatisticsList = Object.values(workerStats).map(
      (stats: any) => ({
        workerUid: stats.workerUid,
        workerName: stats.workerName,
        totalTasks: stats.total,
        completedTasks: stats.completed,
      }),
    );

    const result = {
      totalProjectTasks,
      totalProjectCompletedTasks,
      workerStatisticsList,
    };

    return result;
  }

  /**
   * 작업 상태별 통계 조회
   * @param projectUid 프로젝트 UID
   * @returns 상태별 작업 개수
   */
  async getStatusStatistics(
    user: User,
    projectUid: string,
  ): Promise<StatusStatisticsDataDto> {
    const contents = await this.contentService.getContentsForStatistics(
      projectUid,
    );

    if (!contents || contents.length === 0) {
      return {
        statusCounts: [],
      };
    }

    // 상태별 개수 계산
    const statusCounts = contents.reduce((acc, content) => {
      const status = content.status;
      if (!acc[status]) {
        acc[status] = 0;
      }
      acc[status]++;
      return acc;
    }, {});

    const result = Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count: count as number,
    }));

    return {
      statusCounts: result,
    };
  }

  /**
   * 파트별 작업량 통계 조회
   * @param projectUid 프로젝트 UID
   * @returns 파트별 작업량 통계
   */
  async getPartStatistics(
    user: User,
    projectUid: string,
  ): Promise<PartStatisticsDataDto> {
    const contents = await this.contentService.getContentsForStatistics(
      projectUid,
    );

    if (!contents || contents.length === 0) {
      return {
        partStatistics: [],
        totalProjectTasks: 0,
        totalProjectCompletedTasks: 0,
      };
    }

    // 파트별 통계 계산
    const partStats = contents.reduce((acc, content) => {
      const part = content.ticket?.part || '미분류';

      if (!acc[part]) {
        acc[part] = {
          part,
          total: 0,
          completed: 0,
        };
      }

      acc[part].total++;

      if (
        content.status === ContentStatusEnum.DONE ||
        content.status === ContentStatusEnum.COMPLETE
      ) {
        acc[part].completed++;
      }

      return acc;
    }, {});

    const result = Object.values(partStats).map((stats: any) => ({
      part: stats.part,
      totalTasks: stats.total,
      completedTasks: stats.completed,
    }));

    const totalProjectTasks = contents.length;
    const totalProjectCompletedTasks = contents.filter(
      (content) =>
        content.status === ContentStatusEnum.DONE ||
        content.status === ContentStatusEnum.COMPLETE,
    ).length;

    return {
      partStatistics: result,
      totalProjectTasks,
      totalProjectCompletedTasks,
    };
  }

  /**
   * 업무 리스크 분석 테이블 조회
   * @param projectUid 프로젝트 UID
   * @returns 업무 리스크 분석 테이블
   */
  async getTaskRiskAnalysis(
    user: User,
    projectUid: string,
  ): Promise<TaskRiskAnalysisDto[]> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    const contents = await this.contentService.getList(user, {
      projectUid: projectUid,
    });

    const taskList = contents.taskList;

    const result = await Promise.all(
      taskList.map(async (task) => {
        const taskInfo = await this.contentService.getTask(user, {
          projectUid: projectUid,
          ticketId: task.taskId,
        });
        // 종료일 변경 기록 조회
        const changeEndDateHistories = taskInfo.data.taskHistory.filter(
          (history) =>
            history.status === HistoryStatusEnum.CHANGE &&
            /^종료일이\s/.test(history.detail),
        );

        // 종료일 변경 기록 중 최초 날짜 조회
        const firstEndDateHistory = _.minBy(
          changeEndDateHistories,
          'createdDate',
        );

        // detail에서 날짜 추출 (YYYY-MM-DD 형식)
        const firstEndDate = firstEndDateHistory?.detail
          ? firstEndDateHistory.detail.match(/\d{4}-\d{2}-\d{2}/)?.[0] || null
          : null;

        // 완료 상태 변경 기록 중 최종 날짜 조회
        const doneDate = _.maxBy(
          taskInfo.data.taskHistory.filter(
            (history) => history.afterStatus === ContentStatusEnum.DONE,
          ),
          'createdDate',
        );

        // 지연 사유 조회
        const delayReasons = _.compact(
          taskInfo.data.taskHistory
            .filter((history) => history.delayReason !== null)
            .map((history) => history.delayReason),
        );

        // 지연 일수 계산
        const delayDays =
          delayReasons.length > 0
            ? dayjs(doneDate?.createdDate).diff(
                dayjs(firstEndDate).format('YYYY-MM-DD'),
                'day',
              )
            : 0;

        // 재 시작 횟수 조회
        const reopenCount = taskInfo.data.taskHistory.filter(
          (history) => history.afterStatus === ContentStatusEnum.REOPEN,
        ).length;

        return {
          taskId: task.taskId,
          title: task.title,
          workerName: task.workerName,
          workerProfileImage: task.workerProfileImage,
          firstEndDate: firstEndDate,
          finalEndDate: task.endDate
            ? dayjs(task.endDate).tz('Asia/Seoul').format('YYYY-MM-DD')
            : null,
          delayDays,
          delayReason: delayReasons,
          reopenCount,
          changeEndDateCount: changeEndDateHistories.length,
        };
      }),
    );

    return result;
  }

  /**
   * 업무 분포 추이 조회
   * @param projectUid 프로젝트 UID
   * @returns 업무 분포 추이
   */
  async getTaskDistribution(
    user: User,
    projectUid: string,
  ): Promise<TaskDistributionDataDto> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    const contents = await this.contentService.getList(user, {
      projectUid: projectUid,
    });

    const taskList = contents.taskList;

    const result = await Promise.all(
      taskList.map(async (task) => {
        const taskInfo = await this.contentService.getTask(user, {
          projectUid: projectUid,
          ticketId: task.taskId,
        });

        // 완료 상태 변경 기록 중 최종 날짜 조회
        const doneDate = _.maxBy(
          taskInfo.data.taskHistory.filter(
            (history) => history.afterStatus === ContentStatusEnum.DONE,
          ),
          'createdDate',
        );

        let dateDifference = 0;
        if (task.endDate && doneDate?.createdDate) {
          dateDifference = dayjs(doneDate?.createdDate).diff(
            task.endDate,
            'day',
          );
        }

        return {
          taskId: task.taskId,
          title: task.title,
          part: task.part,
          endDate: task.endDate,
          doneDate: doneDate?.createdDate,
          dateDifference: dateDifference,
        };
      }),
    );

    return {
      taskDistributionList: result,
      projectStartDate: project.startDate,
      projectEndDate: project.endDate,
    };
  }

  /**
   * 평균 체류 시간 조회
   * @param user 사용자 정보
   * @param projectUid 프로젝트 UID
   * @returns 평균 체류 시간 목록
   */
  public async getAverageStayTime(
    user: User,
    projectUid: string,
  ): Promise<AverageStayTimeDataDto> {
    const statistics = await this.averageStayTimeRepository.find({
      where: {
        projectUid,
        isDeleted: false,
      },
      order: { stepName: 'ASC' },
    });

    if (statistics.length === 0) {
      return {
        averageStayTimeList: [],
      };
    }

    const averageStayTimeList = statistics.map((stat) => ({
      stepName: stat.stepName,
      averageDays: Number(stat.averageDays),
    }));

    return {
      averageStayTimeList,
    };
  }

  async getDelayHeatmapAndTaskChartCron(): Promise<DashboardBatchResult> {
    const result: DashboardBatchResult = {
      status: 'SUCCESS',
      date: dayjs().tz('Asia/Seoul').format('YYYY-MM-DD'),
      totalProjects: 0,
      successfulProjects: 0,
      failedProjects: 0,
      failedProjectUids: [],
    };
    let runner: QueryRunner | undefined;
    let connection: Pick<PoolConnection, 'destroy'> | undefined;
    let lockName: string | undefined;
    let lockHeld = false;
    let discardConnection = false;
    let phase: DashboardBatchResult['batchError'] = 'LOCK_ACQUISITION';

    const recordBatchError = (stage: NonNullable<DashboardBatchResult['batchError']>) => {
      result.status = 'FAILED';
      result.batchError ??= stage;
      this.logger.error(`Dashboard batch ${stage}`);
    };

    try {
      runner = this.dataSource.createQueryRunner('master');
      connection = await runner.connect();
      if (typeof connection?.destroy !== 'function') {
        throw new Error('The MySQL connection does not support safe disposal');
      }

      // Use the selected schema and respect the server's identifier case rules.
      const [schema] = await runner.query(
        'SELECT IF(@@lower_case_table_names = 0, DATABASE(), LOWER(DATABASE())) AS schemaName',
      );
      const schemaName = schema?.schemaName;
      if (typeof schemaName !== 'string' || !schemaName) {
        throw new Error('Dashboard batch requires a MySQL schema');
      }
      const schemaHash = createHash('sha256').update(schemaName).digest('base64url');
      lockName = `hoit.dashboard-batch:${schemaHash}`;

      // A rejected acquisition can leave ownership unknown if the server executed it.
      discardConnection = true;
      const [lock] = await runner.query('SELECT GET_LOCK(?, 0) AS acquired', [lockName]);
      // TypeORM's MySQL options can decode these BIGINT results as strings.
      const acquired = lock?.acquired === '1' ? 1 : lock?.acquired === '0' ? 0 : lock?.acquired;
      if (acquired !== 0 && acquired !== 1 && acquired !== null) {
        throw new Error('GET_LOCK returned an unexpected result');
      }
      discardConnection = false;
      if (acquired === 0) {
        result.status = 'SKIPPED';
      } else if (acquired === null) {
        throw new Error('GET_LOCK returned NULL');
      } else {
        lockHeld = true;
        phase = 'PROJECT_LOOKUP';
        const projects: { projectUid: string }[] = (await this.userServiceClient
          .send('dashboard.cron.project.inprogress.list', {})
          .toPromise()) ?? [];

        const seoulNow = dayjs().tz('Asia/Seoul');
        result.date = seoulNow.format('YYYY-MM-DD');
        const today = seoulNow.startOf('day').toDate();
        result.totalProjects = projects.length;
        phase = 'PROJECT_TRANSACTION';

        for (const { projectUid } of projects) {
          try {
            // Both source queries see the same InnoDB snapshot for this project.
            await runner.startTransaction('REPEATABLE READ');
            try {
              await this.replaceProjectSnapshot(runner.manager, projectUid, today, result.date);
            } catch (error) {
              await runner.rollbackTransaction();
              if (this.isDatabaseConnectionError(error)) throw error;
              this.logger.error('Dashboard batch PROJECT_ROLLED_BACK');
              result.failedProjectUids.push(projectUid);
              continue;
            }
          } catch (error) {
            discardConnection = true;
            result.failedProjectUids.push(projectUid);
            throw error;
          }

          try {
            await runner.commitTransaction();
            result.successfulProjects++;
          } catch {
            // A rejected commit cannot establish whether the server persisted it.
            discardConnection = true;
            result.commitUnknownProjectUids = [projectUid];
            result.commitUnknownCount = 1;
            recordBatchError('PROJECT_COMMIT_UNKNOWN');
            break;
          }
        }

        if (result.status !== 'FAILED' && result.failedProjectUids.length > 0) {
          result.status = result.successfulProjects > 0 ? 'PARTIAL_FAILURE' : 'FAILED';
        }
      }
    } catch {
      recordBatchError(phase);
    } finally {
      if (runner?.isTransactionActive && !discardConnection) {
        try {
          await runner.rollbackTransaction();
        } catch {
          discardConnection = true;
          recordBatchError('PROJECT_TRANSACTION');
        }
      }

      if (lockHeld && !discardConnection) {
        try {
          const [lock] = await runner.query('SELECT RELEASE_LOCK(?) AS released', [lockName]);
          if (lock?.released !== 1 && lock?.released !== '1') {
            throw new Error('RELEASE_LOCK did not confirm release');
          }
        } catch {
          discardConnection = true;
          recordBatchError('LOCK_RELEASE');
        }
      }

      try {
        if (discardConnection) {
          // QueryRunner.release() would return the raw connection to the pool.
          // mysql2.destroy() removes it from the pool and closes the server session.
          connection?.destroy();
        } else {
          await runner?.release();
        }
      } catch {
        recordBatchError('CONNECTION_RELEASE');
        if (!discardConnection) {
          try {
            connection?.destroy();
          } catch {
            recordBatchError('CONNECTION_RELEASE');
          }
        }
      }
    }

    result.failedProjects = result.failedProjectUids.length;
    const commitUnknownCount = result.commitUnknownCount ?? 0;
    const unprocessedProjects = result.totalProjects - result.successfulProjects -
      result.failedProjects - commitUnknownCount;
    if (unprocessedProjects > 0) result.unprocessedProjects = unprocessedProjects;
    this.logger.log({
      event: 'DASHBOARD_BATCH_RESULT',
      status: result.status,
      batchError: result.batchError,
      totalProjects: result.totalProjects,
      successfulProjects: result.successfulProjects,
      failedProjects: result.failedProjects,
      commitUnknownCount,
      unprocessedProjects,
    });
    return result;
  }

  private isDatabaseConnectionError(error: unknown): boolean {
    const failure = error as { code?: string; fatal?: boolean } | undefined;
    return failure?.fatal === true ||
      /^(PROTOCOL_|ECONN|EPIPE$|ETIMEDOUT$|ENOTFOUND$|EHOST|ENET|ER_SERVER_SHUTDOWN$|ER_CONNECTION_KILLED$)/.test(failure?.code ?? '');
  }

  private async replaceProjectSnapshot(
    manager: EntityManager,
    projectUid: string,
    today: Date,
    todayString: string,
  ): Promise<void> {
    const taskChartRepository = manager.getRepository(TaskChart);
    const delayHeatmapRepository = manager.getRepository(DelayHeatmap);
    const contentRepository = manager.getRepository(Content);

    // 해당 날짜의 TaskChart 데이터 삭제
    await taskChartRepository.delete({
      projectUid,
      date: today,
    });

    // 해당 날짜의 DelayHeatmap 데이터 삭제
    await delayHeatmapRepository.delete({
      projectUid,
      date: today,
    });

    const inProgressContents = await contentRepository
      .createQueryBuilder('content')
      .innerJoinAndSelect(
        'content.ticket',
        'ticket',
        'ticket.isDeleted = false',
      )
      .where('content.projectUid = :projectUid', {
        projectUid,
      })
      .andWhere('content.status = :status', {
        status: ContentStatusEnum.IN_PROGRESS,
      })
      .andWhere('content.ticket IS NOT NULL')
      .andWhere('content.isDeleted = false')
      .getMany();

    const inProgressContentsByPart = _.groupBy(
      inProgressContents,
      (content) => content.ticket?.part,
    );

    // TaskChart 데이터 생성
    const taskChartData = [];
    for (const part in inProgressContentsByPart) {
      // part가 null이거나 undefined인 경우 스킵
      if (!part || part === 'undefined' || part === 'null') {
        continue;
      }

      const partCount = inProgressContentsByPart[part].length;
      const partName = part;

      taskChartData.push({
        projectUid,
        date: today,
        part: partName,
        inProgressCount: partCount,
      });
    }

    // 일괄 저장
    if (taskChartData.length > 0) {
      await taskChartRepository.save(taskChartData);
    }

    const delayTaskList = await contentRepository
      .createQueryBuilder('content')
      .innerJoinAndSelect(
        'content.ticket',
        'ticket',
        'ticket.isDeleted = false',
      )
      .where('content.projectUid = :projectUid', {
        projectUid,
      })
      .andWhere('content.status = :status', {
        status: ContentStatusEnum.IN_PROGRESS,
      })
      .andWhere('content.ticket IS NOT NULL')
      .andWhere('content.endDate < :today', { today })
      .andWhere('content.isDeleted = false')
      .getMany();

    // DelayHeatmap 데이터 생성
    const delayHeatmapData = [];
    for (const task of delayTaskList) {
      // endDate가 null인 경우 스킵
      if (!task.endDate) {
        continue;
      }

      const ticket = task.ticket;
      const part = ticket?.part;

      // part가 null인 경우 스킵
      if (!part) {
        continue;
      }

      const delayDays = dayjs(todayString).diff(dayjs(task.endDate), 'day');
      const delayReason = task.delayReason;

      delayHeatmapData.push({
        projectUid,
        date: today,
        part: part,
        workerUid: task.workerUid,
        workerName: task.workerName,
        title: task.title,
        delayDay: delayDays,
        delayReason: delayReason ?? null,
      });
    }

    // 일괄 저장
    if (delayHeatmapData.length > 0) {
      await delayHeatmapRepository.save(delayHeatmapData);
    }
  }

  async getDelayHeatmap(
    user: User,
    projectUid: string,
  ): Promise<DelayHeatmapResultDto> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    const partList = await this.ticketRepository.find({
      where: {
        projectUid: projectUid,
      },
      select: ['part'],
    });

    const uniqueParts = Array.from(
      new Set(partList.map((ticket) => ticket.part)),
    );

    const delayHeatmapData = await this.delayHeatmapRepository.find({
      where: {
        projectUid: projectUid,
      },
    });

    // 날짜로 먼저 그룹화
    const groupedByDate = _.groupBy(delayHeatmapData, (item) =>
      dayjs(item.date).format('YYYY-MM-DD'),
    );

    // DTO 구조로 변환
    const delayHeatmapList: DelayHeatmapDto[] = [];

    for (const date in groupedByDate) {
      // 각 날짜 그룹 내에서 part로 다시 그룹화
      const groupedByPart = _.groupBy(groupedByDate[date], 'part');

      // DelayHeatmapDataGroupDto 배열 생성
      const list: DelayHeatmapDataGroupDto[] = [];

      for (const part in groupedByPart) {
        // DelayHeatmapDataDto 배열 생성
        const tasks: DelayHeatmapDataDto[] = groupedByPart[part].map(
          (item) => ({
            workerUid: item.workerUid,
            workerName: item.workerName,
            title: item.title,
            delayDay: item.delayDay,
            delayReason: item.delayReason,
          }),
        );

        list.push({
          part: part,
          task: tasks,
        });
      }

      delayHeatmapList.push({
        date: new Date(date),
        list: list,
      });
    }

    // 날짜 순으로 정렬
    delayHeatmapList.sort((a, b) => a.date.getTime() - b.date.getTime());

    return {
      delayHeatmapList,
      partList: uniqueParts,
    };
  }

  async getTaskChart(user: User, projectUid: string): Promise<TaskChartDto[]> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    if (!userInfo) {
      throw new NotFoundException('멤버를 찾을 수 없습니다.');
    }

    const taskChartList = await this.taskChartRepository.find({
      where: {
        projectUid: projectUid,
      },
      order: {
        date: 'ASC',
      },
    });

    // 날짜로 그룹화
    const groupedByDate = _.groupBy(taskChartList, (item) =>
      dayjs(item.date).format('YYYY-MM-DD'),
    );

    // DTO 구조로 변환
    const result: TaskChartDto[] = [];

    for (const date in groupedByDate) {
      // 각 날짜별로 part별 데이터를 TaskChartDataDto 배열로 변환
      const list: TaskChartDataDto[] = groupedByDate[date].map((item) => ({
        part: item.part,
        count: item.inProgressCount,
      }));

      result.push({
        date: new Date(date),
        list: list,
      });
    }

    // 날짜 순으로 정렬
    result.sort((a, b) => a.date.getTime() - b.date.getTime());

    return result;
  }

  /**
   * 주요 지연 사유 조회
   * @param user 사용자 정보
   * @param projectUid 프로젝트 UID
   * @returns 주요 지연 사유 목록
   */
  public async getDelayReason(
    user: User,
    projectUid: string,
  ): Promise<DelayReasonDto[]> {
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    // 지연 사유가 있는 기록 조회
    const histories = await this.historyService.findDelayReasonHistories(
      projectUid,
    );

    if (histories.length === 0) {
      return [];
    }

    // 지연 사유별로 그룹화하여 카운트
    const delayReasonCount = _.countBy(histories, 'delayReason');

    // DTO 배열 생성 및 정렬 (내림차순)
    const delayReasonList: DelayReasonDto[] = Object.entries(
      delayReasonCount,
    ).map(([delayReason, count]) => ({
      delayReason: delayReason as ContentDelayEnum,
      count: count as number,
    }));

    // 발생 횟수 내림차순 정렬
    delayReasonList.sort((a, b) => b.count - a.count);

    return delayReasonList;
  }
}
