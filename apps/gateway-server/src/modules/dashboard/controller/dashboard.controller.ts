// ** Nest Imports
import { BadGatewayException, Controller, Get, Inject, Param, UseGuards } from '@nestjs/common';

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
  DashboardBatchResult,
  dashboardBatchErrorCodes,
  WorkerTaskStatisticsResponseDto,
  StatusStatisticsResponseDto,
  PartStatisticsResponseDto,
  GetUser,
  User,
  TaskRiskAnalysisResponseDto,
  TaskDistributionResponseDto,
  AverageStayTimeResponseDto,
  DelayHeatmapResponseDto,
  TaskChartResponseDto,
  DelayReasonResponseDto,
} from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

function isDashboardBatchResult(
  value: unknown,
  statuses: Record<DashboardBatchResult['status'], string>,
): value is DashboardBatchResult {
  if (!value || typeof value !== 'object') return false;
  const result = value as Partial<DashboardBatchResult>;
  const isCount = (count: unknown): count is number =>
    typeof count === 'number' && Number.isSafeInteger(count) && count >= 0;
  const matchesProjectCount = (uids: unknown, count: number) =>
    Array.isArray(uids) && uids.length === count && uids.every(uid => typeof uid === 'string');
  const unprocessed = result.unprocessedProjects === undefined ? 0 : result.unprocessedProjects;
  const unknown = result.commitUnknownCount === undefined ? 0 : result.commitUnknownCount;

  return typeof result.status === 'string' &&
    Object.prototype.hasOwnProperty.call(statuses, result.status) &&
    typeof result.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(result.date) &&
    isCount(result.totalProjects) && isCount(result.successfulProjects) &&
    isCount(result.failedProjects) && matchesProjectCount(result.failedProjectUids, result.failedProjects) &&
    isCount(unknown) && isCount(unprocessed) &&
    (result.batchError === undefined || dashboardBatchErrorCodes.includes(result.batchError)) &&
    (result.commitUnknownProjectUids !== undefined
      ? matchesProjectCount(result.commitUnknownProjectUids, unknown)
      : unknown === 0) &&
    result.totalProjects === result.successfulProjects + result.failedProjects + unknown + unprocessed;
}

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

  /**
   *  지연 히트맵, 업무 영역 차트 cron
   */
  @ApiOperation({ summary: '지연 히트맵, 업무 영역 차트 cron' })
  @Get('/task/chart/cron')
  public async getTaskChartCron(): Promise<CommonResponse<DashboardBatchResult>> {
    const data = await this.taskServiceClient
      .send<unknown>('dashboard.cron.delayheatmap.taskchart', {})
      .toPromise();

    if (data === undefined) {
      return CommonResponse.createResponseMessage({
        message: '지연 히트맵, 업무 영역 차트 cron 성공',
        statusCode: 200,
      });
    }

    const message: Record<DashboardBatchResult['status'], string> = {
      SUCCESS: '지연 히트맵, 업무 영역 차트 집계 완료',
      PARTIAL_FAILURE: '일부 프로젝트 통계 집계 실패',
      FAILED: '통계 집계 실패',
      SKIPPED: '이미 통계 집계가 실행 중입니다.',
    };

    if (!isDashboardBatchResult(data, message)) {
      throw new BadGatewayException('통계 집계 응답 형식이 올바르지 않습니다.');
    }

    return CommonResponse.createResponse({
      data,
      message: message[data.status],
      statusCode: 200,
    });
  }

  /**
   * 지연 히트맵 조회
   */
  @ApiOperation({ summary: '지연 히트맵 조회' })
  @ApiResponse({ type: DelayHeatmapResponseDto })
  @Get('/delay/heatmap/:projectUid')
  public async getDelayHeatmap(
    @GetUser() user: User,
    @Param('projectUid') projectUid: string,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('dashboard.delay.heatmap', { user, projectUid })
      .toPromise();

    return CommonResponse.createResponse<DelayHeatmapResponseDto>({
      data,
      message: '지연 히트맵 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * 업무 영역 차트 조회
   */
  @ApiOperation({ summary: '업무 영역 차트 조회' })
  @ApiResponse({ type: TaskChartResponseDto })
  @Get('/task/chart/:projectUid')
  public async getTaskChart(
    @GetUser() user: User,
    @Param('projectUid') projectUid: string,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('dashboard.task.chart', { user, projectUid })
      .toPromise();

    return CommonResponse.createResponse<TaskChartResponseDto>({
      data,
      message: '업무 영역 차트 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * 주요 지연 사유 조회
   */
  @ApiOperation({ summary: '주요 지연 사유 조회' })
  @ApiResponse({ type: DelayReasonResponseDto })
  @Get('/delay/reason/:projectUid')
  public async getDelayReason(
    @GetUser() user: User,
    @Param('projectUid') projectUid: string,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('dashboard.delay.reason', { user, projectUid })
      .toPromise();

    return CommonResponse.createResponse<DelayReasonResponseDto>({
      data,
      message: '주요 지연 사유 조회 성공',
      statusCode: 200,
    });
  }
}
