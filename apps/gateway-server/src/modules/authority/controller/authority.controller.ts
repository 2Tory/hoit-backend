// ** Nest Imports
import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Module Imports
// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

// ** Utils Imports
// ** Response Imports
import {
  AuthorityListResponseDto,
  AuthoritySaveRequestDto,
  AuthorityUpdateRequestDto,
  CommonResponse,
  createServerExceptionResponse,
  createUnauthorizedResponse,
  GetUser,
  User,
} from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** Dto Imports

@ApiTags('Authority')
@ApiBearerAuth('access-token')
@UseGuards(JwtAccessGuard)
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
  @ApiResponse({ type: AuthorityListResponseDto })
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
  @ApiResponse({ type: AuthorityListResponseDto })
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

  /**
   * 프로젝트 권한 생성
   * @param user 사용자 정보
   * @param request 권한 생성 요청 DTO
   */
  @ApiOperation({ summary: '프로젝트 권한 생성' })
  @ApiBody({ type: AuthoritySaveRequestDto })
  @ApiResponse({ type: AuthorityListResponseDto })
  @Post('/')
  public async createAuthority(
    @GetUser() user: User,
    @Body() request: AuthoritySaveRequestDto,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('authority.save', { user, request })
      .toPromise();

    return CommonResponse.createResponse<AuthorityListResponseDto>({
      data,
      message: '프로젝트 권한 생성 성공',
      statusCode: 201,
    });
  }

  /**
   * 프로젝트 권한 수정
   * @param user 사용자 정보
   * @param request 권한 수정 요청 DTO
   */
  @ApiOperation({ summary: '프로젝트 권한 수정' })
  @ApiBody({ type: AuthorityUpdateRequestDto })
  @Put('/')
  public async updateAuthority(
    @GetUser() user: User,
    @Body() request: AuthorityUpdateRequestDto,
  ): Promise<any> {
    await this.taskServiceClient.send('authority.update', request).toPromise();

    return CommonResponse.createResponseMessage({
      message: '프로젝트 권한 수정 성공',
      statusCode: 200,
    });
  }
}
