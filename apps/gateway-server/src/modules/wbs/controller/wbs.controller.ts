// ** Nest Imports
import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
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
  CommonResponse,
  createServerExceptionResponse,
  createUnauthorizedResponse,
  GetUser,
  User, WbsResponseDto,
} from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** Dto Imports

@ApiTags('WBS')
@ApiBearerAuth('access-token')
@UseGuards(JwtAccessGuard)
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/wbs', version: '1' })
export default class WbsController {
  constructor(
    @Inject('TASK_SERVICE') private readonly taskServiceClient: ClientProxy,
  ) {}

  /**
   * WBS 전체 리스트 조회
   */
  @ApiOperation({ summary: 'WBS 전체 리스트 조회' })
  @ApiResponse({ type: WbsResponseDto, isArray: true })
  @Get('/')
  public async findAll(@GetUser() user: User): Promise<any> {
    const data = await this.taskServiceClient
      .send('wbs.find.all', user)
      .toPromise();

    return CommonResponse.createResponse<WbsResponseDto>({
      data,
      message: 'WBS 전체 리스트 조회 성공',
      statusCode: 200,
    });
  }
}
