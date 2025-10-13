// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';
import {
  ContentStatusEnum,
  User,
  WorkerStatisticsDataDto,
  StatusStatisticsDataDto,
  PartStatisticsDataDto,
} from 'common-nestjs';

// ** Custom Module Imports
import ContentService from '../../content/service/content.service';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class DashboardService {
  private readonly logger = new Logger(DashboardService.name);

  constructor(private readonly contentService: ContentService) {}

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
}
