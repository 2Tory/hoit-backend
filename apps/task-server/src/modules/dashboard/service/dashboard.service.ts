// ** Nest Imports
import { Inject, Injectable, Logger, forwardRef } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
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
} from 'common-nestjs';

// ** Custom Module Imports
import ContentService from '../../content/service/content.service';
import AverageStayTimeRepository from '../repository/average.stay.time.repository';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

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
  ) {}

  /**
   * 멤버별 작업량 통계 조회
   * @param projectUid 프로젝트 UID
   * @returns 멤버별 작업량 통계 데이터
   */
  async getWorkerStatistics(
    user: User,
    projectUid: string,
  ): Promise<WorkerStatisticsDataDto> {
    const contents = await this.contentService.getContentsForStatistics(
      projectUid,
    );

    if (!contents || contents.length === 0) {
      return {
        totalProjectTasks: 0,
        totalProjectCompletedTasks: 0,
        workerStatisticsList: [],
      };
    }

    const workerStats = contents.reduce((acc, content) => {
      if (!content.workerUid || !content.workerName) return acc;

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
    const totalProjectTasks = contents.length;
    const totalProjectCompletedTasks = contents.filter(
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
}
