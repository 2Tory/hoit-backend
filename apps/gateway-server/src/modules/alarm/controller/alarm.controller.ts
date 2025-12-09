// ** Nest Imports
import {
  Controller,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Module Imports
// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

// ** Utils Imports
// ** Response Imports
import {
  AlarmResponseDto,
  CommonResponse,
  createServerExceptionResponse,
  createUnauthorizedResponse,
  GetUser,
  User,
} from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** Dto Imports

@ApiTags('Alarm')
@UseGuards(JwtAccessGuard)
@ApiBearerAuth('access-token')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/alarm', version: '1' })
export default class AlarmController {
  constructor(
    @Inject('TASK_SERVICE') private readonly taskServiceClient: ClientProxy,
  ) {}

  /**
   * 알림 목록 조회
   * @returns 알림 목록
   */
  @ApiOperation({ summary: '내 알림 전체 리스트 조회' })
  @ApiResponse({ type: AlarmResponseDto, isArray: true })
  @Get('/')
  public async findAll(
    @GetUser() user: User,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('alarm.find.all', { user })
      .toPromise();

    return CommonResponse.createResponse<AlarmResponseDto>({
      data,
      message: '알림 전체 리스트 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * 알림 읽음 처리
   * @returns 알림 읽음 처리 결과
   */
  @ApiOperation({ summary: '알림 읽음 처리' })
  @ApiResponse({ type: CommonResponse })
  @Put('/:alarmId/read')
  public async readAlarm(
    @GetUser() user: User,
    @Param('alarmId', ParseIntPipe) alarmId: number,
  ): Promise<any> {
    await this.taskServiceClient
      .send('alarm.read', { user, alarmId })
      .toPromise();

    return CommonResponse.createResponseMessage({
      message: '알림 읽음 처리 성공',
      statusCode: 200,
    });
  }

  /**
   * 알림 전체 읽음 처리
   * @returns 알림 전체 읽음 처리 결과
   */
  @ApiOperation({ summary: '알림 전체 읽음 처리' })
  @ApiResponse({ type: CommonResponse })
  @Put('/read')
  public async readAllAlarms(
    @GetUser() user: User,
    @Query('projectUid') projectUid: string,
  ): Promise<any> {
    await this.taskServiceClient
      .send('alarm.read.all', { projectUid, user })
      .toPromise();

    return CommonResponse.createResponseMessage({
      message: '알림 전체 읽음 처리 성공',
      statusCode: 200,
    });
  }
}
