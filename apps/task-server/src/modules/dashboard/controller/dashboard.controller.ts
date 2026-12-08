// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import DashboardService from '../service/dashboard.service';
import { DashboardBatchResult, User } from 'common-nestjs';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports
@Controller({ path: '/', version: '1' })
export default class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * 멤버별 작업량 통계 조회
   */
  @MessagePattern('dashboard.worker.statistics')
  public async getWorkerStatistics(
    @Payload()
    data: {
      user: User;
      projectUid: string;
    },
  ) {
    return this.dashboardService.getWorkerStatistics(
      data.user,
      data.projectUid,
    );
  }

  /**
   * 작업 상태별 통계 조회
   */
  @MessagePattern('dashboard.status.statistics')
  public async getStatusStatistics(
    @Payload()
    data: {
      user: User;
      projectUid: string;
    },
  ) {
    return this.dashboardService.getStatusStatistics(
      data.user,
      data.projectUid,
    );
  }

  /**
   * 파트별 작업량 통계 조회
   */
  @MessagePattern('dashboard.part.statistics')
  public async getPartStatistics(
    @Payload()
    data: {
      user: User;
      projectUid: string;
    },
  ) {
    return this.dashboardService.getPartStatistics(data.user, data.projectUid);
  }

  /**
   * 업무 리스크 분석 테이블 조회
   */
  @MessagePattern('dashboard.task.risk.analysis')
  public async getTaskRiskAnalysis(
    @Payload()
    data: {
      user: User;
      projectUid: string;
    },
  ) {
    const result = await this.dashboardService.getTaskRiskAnalysis(
      data.user,
      data.projectUid,
    );

    return result;
  }

  /**
   * 업무 분포 추이 조회
   */
  @MessagePattern('dashboard.task.distribution')
  public async getTaskDistribution(
    @Payload()
    data: {
      user: User;
      projectUid: string;
    },
  ) {
    return await this.dashboardService.getTaskDistribution(
      data.user,
      data.projectUid,
    );
  }

  /**
   * 평균 체류 시간 조회
   */
  @MessagePattern('dashboard.average.stay.time')
  public async getAverageStayTime(
    @Payload()
    data: {
      user: User;
      projectUid: string;
    },
  ) {
    return await this.dashboardService.getAverageStayTime(
      data.user,
      data.projectUid,
    );
  }

  /**
   * 지연 히트맵 조회
   */
  @MessagePattern('dashboard.delay.heatmap')
  public async getDelayHeatmap(
    @Payload()
    data: {
      user: User;
      projectUid: string;
    },
  ) {
    return await this.dashboardService.getDelayHeatmap(
      data.user,
      data.projectUid,
    );
  }

  /**
   * 작업 차트 조회
   */
  @MessagePattern('dashboard.task.chart')
  public async getTaskChart(
    @Payload()
    data: {
      user: User;
      projectUid: string;
    },
  ) {
    return await this.dashboardService.getTaskChart(data.user, data.projectUid);
  }

  /**
   * 지연 히트맵, 업무 영역 차트 cron
   */
  @MessagePattern('dashboard.cron.delayheatmap.taskchart')
  public async getDelayHeatmapAndTaskChartCron(): Promise<DashboardBatchResult> {
    return await this.dashboardService.getDelayHeatmapAndTaskChartCron();
  }

  /**
   * 주요 지연 사유 조회
   */
  @MessagePattern('dashboard.delay.reason')
  public async getDelayReason(
    @Payload()
    data: {
      user: User;
      projectUid: string;
    },
  ) {
    return await this.dashboardService.getDelayReason(
      data.user,
      data.projectUid,
    );
  }
}
