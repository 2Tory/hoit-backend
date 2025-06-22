// ** Nest Imports
import { Controller, Get, Inject } from '@nestjs/common';

// ** Module Imports

// ** Swagger Imports
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ClientProxy } from '@nestjs/microservices';

// ** Utils Imports

// ** Response Imports
import {
  AlarmResponseDto,
  CommonResponse,
  createServerExceptionResponse,
  createUnauthorizedResponse, GetUser, User, WbsResponseDto,
} from 'common-nestjs';

// ** Dto Imports

@ApiTags('Alarm')
@ApiBearerAuth('access-token')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/', version: '1' })
export default class AlarmController {
  constructor(
    @Inject('TASK_SERVICE') private readonly taskServiceClient: ClientProxy,
  ) {}

  /**
   * 알림 목록 조회
   * @returns 알림 목록
   */
  @ApiOperation({ summary: '알림 전체 리스트 조회' })
  @ApiResponse({ type: AlarmResponseDto, isArray: true })
  @Get('/')
  public async findAll(@GetUser() user: User): Promise<any> {
    const data = await this.taskServiceClient
      .send('alarm.find.all', user)
      .toPromise();

    return CommonResponse.createResponse<AlarmResponseDto>({
      data,
      message: '알림 전체 리스트 조회 성공',
      statusCode: 200,
    });
  }
}
