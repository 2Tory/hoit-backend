// ** Nest Imports
import { Controller, Get, Inject, Param, UseGuards } from '@nestjs/common';

// ** Module Imports

// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ClientProxy } from '@nestjs/microservices';

// ** Utils Imports

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
  CommonResponse,
  WorkerTaskStatisticsResponseDto,
  StatusStatisticsResponseDto,
  PartStatisticsResponseDto,
  GetUser,
  User,
  TaskRiskAnalysisResponseDto,
  TaskDistributionResponseDto,
  AverageStayTimeResponseDto,
} from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** Dto Imports

@ApiTags('Dashboard')
@ApiBearerAuth('access-token')
@UseGuards(JwtAccessGuard)
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/dashboard', version: '1' })
export default class DashboardController {
  constructor(
    @Inject('TASK_SERVICE') private readonly taskServiceClient: ClientProxy,
  ) {}

  /**
   * 멤버별 작업량 통계 조회
   * @param projectUid 프로젝트 UID
   * @returns 멤버별 작업량 통계 데이터
   */
  @ApiOperation({ summary: '멤버별 작업량 통계 조회' })
  @ApiResponse({ type: WorkerTaskStatisticsResponseDto })
  @Get('/worker/:projectUid')
  public async getWorkerStatistics(
    @GetUser() user: User,
    @Param('projectUid') projectUid: string,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('dashboard.worker.statistics', { user, projectUid })
      .toPromise();

    return CommonResponse.createResponse<WorkerTaskStatisticsResponseDto>({
      data,
      message: '멤버별 작업량 통계 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * 작업 상태별 통계 조회
   * @param projectUid 프로젝트 UID
   * @returns 상태별 작업 개수
   */
  @ApiOperation({ summary: '작업 상태별 통계 조회' })
  @ApiResponse({ type: StatusStatisticsResponseDto })
  @Get('/status/:projectUid')
  public async getStatusStatistics(
    @GetUser() user: User,
    @Param('projectUid') projectUid: string,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('dashboard.status.statistics', { user, projectUid })
      .toPromise();

    return CommonResponse.createResponse<StatusStatisticsResponseDto>({
      data,
      message: '작업 상태별 통계 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * 파트별 작업량 통계 조회
   * @param projectUid 프로젝트 UID
   * @returns 파트별 작업량 통계
   */
  @ApiOperation({ summary: '파트별 작업량 통계 조회' })
  @ApiResponse({ type: PartStatisticsResponseDto })
  @Get('/part/:projectUid')
  public async getPartStatistics(
    @GetUser() user: User,
    @Param('projectUid') projectUid: string,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('dashboard.part.statistics', { user, projectUid })
      .toPromise();

    return CommonResponse.createResponse<PartStatisticsResponseDto>({
      data,
      message: '파트별 작업량 통계 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * 업무 리스트 분석 테이블 조회
   */
  @ApiOperation({ summary: '업무 리스크 분석 테이블 조회' })
  @ApiResponse({ type: TaskRiskAnalysisResponseDto })
  @Get('/task/risk/:projectUid')
  public async getTaskRiskAnalysis(
    @GetUser() user: User,
    @Param('projectUid') projectUid: string,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('dashboard.task.risk.analysis', { user, projectUid })
      .toPromise();

    return CommonResponse.createResponse<TaskRiskAnalysisResponseDto>({
      data,
      message: '업무 리스크 분석 테이블 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * 업무 분포 추이
   */
  @ApiOperation({ summary: '업무 분포 추이 조회' })
  @ApiResponse({ type: TaskDistributionResponseDto })
  @Get('/task/distribution/:projectUid')
  public async getTaskDistribution(
    @GetUser() user: User,
    @Param('projectUid') projectUid: string,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('dashboard.task.distribution', { user, projectUid })
      .toPromise();

    return CommonResponse.createResponse<TaskDistributionResponseDto>({
      data,
      message: '업무 분포 추이 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * 평균 체류 시간 조회
   * @param projectUid 프로젝트 UID
   * @returns 평균 체류 시간 목록
   */
  @ApiOperation({ summary: '평균 체류 시간 조회' })
  @ApiResponse({ type: AverageStayTimeResponseDto })
  @Get('/average/stay/:projectUid')
  public async getAverageStayTime(
    @GetUser() user: User,
    @Param('projectUid') projectUid: string,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('dashboard.average.stay.time', { user, projectUid })
      .toPromise();

    return CommonResponse.createResponse<AverageStayTimeResponseDto>({
      data,
      message: '평균 체류 시간 조회 성공',
      statusCode: 200,
    });
  }
}
