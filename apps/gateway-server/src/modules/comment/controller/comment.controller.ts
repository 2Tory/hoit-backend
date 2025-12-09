// ** Nest Imports
import { Body, Controller, Inject, Post, UseGuards } from '@nestjs/common';

// ** Module Imports

// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ClientProxy } from '@nestjs/microservices';

// ** Utils Imports

// ** Response Imports
import {
  CommentCreateDto,
  CommentGetDto,
  CommentGetOneResponseDto,
  CommonResponse,
  createServerExceptionResponse,
  createUnauthorizedResponse,
  GetUser,
  User,
  commentResponse,
} from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** Dto Imports

@ApiTags('Comment')
@ApiBearerAuth('access-token')
@UseGuards(JwtAccessGuard)
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/comment', version: '1' })
export default class CommentController {
  constructor(
    @Inject('TASK_SERVICE') private readonly taskServiceClient: ClientProxy,
  ) {}

  /**
   * 댓글 생성
   * @param user 사용자
   * @param dto 댓글 생성 요청 DTO
   * @returns 댓글 생성 성공 여부
   */
  @Post('/create')
  @ApiOperation({ summary: '댓글 생성' })
  @ApiBody({ type: CommentCreateDto })
  @ApiResponse(commentResponse.create[200])
  @ApiResponse(commentResponse.create[400])
  @ApiResponse(commentResponse.create[404])
  @ApiResponse(commentResponse.create[500])
  public async create(
    @GetUser() user: User,
    @Body() dto: CommentCreateDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('comment.create', { user, dto })
      .toPromise();
    return CommonResponse.createResponse<CommentGetOneResponseDto>({
      data: result,
      message: '댓글 생성 성공',
      statusCode: 200,
    });
  }

  /**
   * 댓글 목록 조회
   * @param user 사용자
   * @param dto 댓글 목록 조회 요청 DTO
   * @returns 댓글 목록
   */
  @Post('/list')
  @ApiOperation({ summary: '댓글 목록 조회' })
  @ApiBody({ type: CommentGetDto })
  @ApiResponse(commentResponse.getList[200])
  @ApiResponse(commentResponse.getList[400])
  @ApiResponse(commentResponse.getList[404])
  @ApiResponse(commentResponse.getList[500])
  public async getList(
    @GetUser() user: User,
    @Body() dto: CommentGetDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('comment.get.list', { user, dto })
      .toPromise();
    return CommonResponse.createResponse<CommentGetOneResponseDto>({
      data: result,
      message: '댓글 목록 조회 성공',
      statusCode: 200,
    });
  }
}
