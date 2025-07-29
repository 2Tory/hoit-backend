// ** Nest Imports
import {
  Body,
  Controller,
  Inject,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  CommonResponse,
  ContentUpdateStatusDto,
  createServerExceptionResponse,
  createUnauthorizedResponse,
  GetUser,
  IssueCreateDto,
  IssueGetOneDto,
  IssueGetOneResponseDto,
  IssueUpdateDto,
  ResponseDto,
  TaskCreateDto,
  GetTaskCreateDataDto,
  TaskGetCreateDataResponseDto,
  TaskGetListDto,
  TaskGetListResponseDto,
  TaskGetOneDto,
  TaskGetOneResponseDto,
  TaskUpdateDto,
  User,
} from 'common-nestjs';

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
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** Response Imports

// ** Dto Imports

@ApiTags('Content')
@ApiBearerAuth('access-token')
@UseGuards(JwtAccessGuard)
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/content', version: '1' })
export default class ContentController {
  constructor(
    @Inject('TASK_SERVICE') private readonly taskServiceClient: ClientProxy,
  ) {}

  /**
   * 업무 생성 데이터 조회
   * @param user 사용자
   * @param dto 업무 생성 데이터 조회 요청 DTO
   * @returns 업무 생성 데이터
   */
  @Post('/create/task/data')
  @ApiOperation({ summary: '업무 생성 데이터 조회' })
  @ApiBody({ type: GetTaskCreateDataDto })
  @ApiResponse({ type: TaskGetCreateDataResponseDto })
  public async getCreateData(
    @GetUser() user: User,
    @Body() dto: GetTaskCreateDataDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('content.get.create.data', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<TaskGetCreateDataResponseDto>({
      data: result,
      message: '업무 생성 데이터 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * 업무 생성
   * @param user 사용자
   * @param dto 업무 생성 요청 DTO
   * @returns 업무 생성 성공 여부
   */
  @Post('/create/task')
  @ApiOperation({ summary: '업무 생성' })
  @ApiBody({ type: TaskCreateDto })
  @ApiResponse({ type: TaskGetOneResponseDto })
  public async createTask(
    @GetUser() user: User,
    @Body() dto: TaskCreateDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('content.create.task', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<TaskGetOneResponseDto>({
      data: result,
      message: '업무 생성 성공',
      statusCode: 200,
    });
  }

  /**
   * 업무 수정
   * @param user 사용자
   * @param dto 업무 수정 요청 DTO
   * @returns 업무 수정 성공 여부
   */
  @Patch('/update/task')
  @ApiOperation({ summary: '업무 수정' })
  @ApiBody({ type: TaskUpdateDto })
  @ApiResponse({ type: TaskGetOneResponseDto })
  public async updateTask(
    @GetUser() user: User,
    @Body() dto: TaskUpdateDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('content.update.task', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<TaskGetOneResponseDto>({
      data: result,
      message: '업무 수정 성공',
      statusCode: 200,
    });
  }

  /**
   * 업무 조회
   * @param user 사용자
   * @param dto 업무 조회 요청 DTO
   * @returns 업무 정보
   */
  @Post('/get/task')
  @ApiOperation({ summary: '업무 조회' })
  @ApiBody({ type: TaskGetOneDto })
  @ApiResponse({ type: TaskGetOneResponseDto })
  public async getTask(
    @GetUser() user: User,
    @Body() dto: TaskGetOneDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('content.get.one.task', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<TaskGetOneResponseDto>({
      data: result,
      message: '업무 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * 이슈 생성
   * @param user 사용자
   * @param dto 이슈 생성 요청 DTO
   * @returns 이슈 생성 성공 여부
   */
  @Post('/create/issue')
  @ApiOperation({ summary: '이슈 생성' })
  @ApiBody({ type: IssueCreateDto })
  @ApiResponse({ type: IssueGetOneResponseDto })
  public async createIssue(
    @GetUser() user: User,
    @Body() dto: IssueCreateDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('content.create.issue', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<IssueGetOneResponseDto>({
      data: result,
      message: '이슈 생성 성공',
      statusCode: 200,
    });
  }

  /**
   * 이슈 조회
   * @param user 사용자
   * @param dto 이슈 조회 요청 DTO
   * @returns 이슈 정보
   */
  @Post('/get/issue')
  @ApiOperation({ summary: '이슈 조회' })
  @ApiBody({ type: IssueGetOneDto })
  @ApiResponse({ type: IssueGetOneResponseDto })
  public async getIssue(
    @GetUser() user: User,
    @Body() dto: IssueGetOneDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('content.get.one.issue', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<IssueGetOneResponseDto>({
      data: result,
      message: '이슈 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * 이슈 수정
   * @param user 사용자
   * @param dto 이슈 수정 요청 DTO
   * @returns 이슈 수정 성공 여부
   */
  @Patch('/update/issue')
  @ApiOperation({ summary: '이슈 수정' })
  @ApiBody({ type: IssueUpdateDto })
  @ApiResponse({ type: IssueGetOneResponseDto })
  public async updateIssue(
    @GetUser() user: User,
    @Body() dto: IssueUpdateDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('content.update.issue', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<IssueGetOneResponseDto>({
      data: result,
      message: '이슈 수정 성공',
      statusCode: 200,
    });
  }

  /**
   * 업무, 이슈 목록 조회
   * @param user 사용자
   * @param dto 업무, 이슈 목록 조회 요청 DTO
   * @returns 업무, 이슈 목록
   */
  @Post('/list')
  @ApiOperation({ summary: '업무, 이슈 목록 조회' })
  @ApiBody({ type: TaskGetListDto })
  @ApiResponse({ type: TaskGetListResponseDto })
  public async getList(
    @GetUser() user: User,
    @Body() dto: TaskGetListDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('content.get.list', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<TaskGetListResponseDto>({
      data: result,
      message: '업무, 이슈 목록 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * 콘텐츠 상태 수정
   * @param user 사용자
   * @param dto 콘텐츠 상태 수정 요청 DTO
   * @returns 콘텐츠 상태 수정 성공 여부
   */
  @Patch('/update/status')
  @ApiOperation({ summary: '콘텐츠 상태 수정' })
  @ApiBody({ type: ContentUpdateStatusDto })
  @ApiResponse({
    status: 200,
    description: '콘텐츠 상태 수정 성공',
    schema: {
      type: 'object',
      properties: {
        statusCode: {
          type: 'number',
          example: 200,
        },
        message: {
          type: 'string',
          example: '콘텐츠 상태 수정 성공',
        },
      },
    },
  })
  public async updateStatus(
    @GetUser() user: User,
    @Body() dto: ContentUpdateStatusDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('content.update.status', { user, dto })
      .toPromise();

    return CommonResponse.createResponseMessage<ResponseDto>({
      message: '콘텐츠 상태 수정 성공',
      statusCode: 200,
    });
  }
}
