// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import DashboardService from '../service/dashboard.service';
import { User } from 'common-nestjs';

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
}
