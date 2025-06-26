// ** Nest Imports
import { Controller, Get, Inject, Param } from '@nestjs/common';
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
  AuthorityResponseDto,
  CommonResponse,
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';

// ** Dto Imports

@ApiTags('Alarm')
@ApiBearerAuth('access-token')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/authority', version: '1' })
export default class AuthorityController {
  constructor(
    @Inject('TASK_SERVICE') private readonly taskServiceClient: ClientProxy,
  ) {}

  /**
   * 프로젝트 권한 템플릿 조회
   * @returns 권한 템플릿 목록
   */
  @ApiOperation({ summary: '프로젝트 권한 템플릿 조회' })
  @ApiResponse({ type: AuthorityResponseDto, isArray: true })
  @Get('/')
  public async findTemplate(): Promise<any> {
    const data = await this.taskServiceClient
      .send('authority.find.template', {})
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 권한 템플릿 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * 권한 목록 조회
   * @param projectUid 프로젝트 UID
   * @returns 권한 목록
   */
  @ApiOperation({ summary: '프로젝트 권한 리스트 조회' })
  @ApiResponse({ type: AuthorityResponseDto, isArray: true })
  @Get('/:projectUid')
  public async findAll(@Param('projectUid') projectUid: string): Promise<any> {
    const data = await this.taskServiceClient
      .send('authority.find.all', projectUid)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 권한 목록 조회 성공',
      statusCode: 200,
    });
  }
}
