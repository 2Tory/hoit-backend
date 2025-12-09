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
  contentResponse,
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
  @ApiResponse(contentResponse.createData[200])
  @ApiResponse(contentResponse.createData[404])
  @ApiResponse(contentResponse.createData[500])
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
  @ApiResponse(contentResponse.taskCreate[200])
  @ApiResponse(contentResponse.taskCreate[403])
  @ApiResponse(contentResponse.taskCreate[404])
  @ApiResponse(contentResponse.taskCreate[500])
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
  @ApiResponse(contentResponse.taskUpdate[200])
  @ApiResponse(contentResponse.taskUpdate[403])
  @ApiResponse(contentResponse.taskUpdate[404])
  @ApiResponse(contentResponse.taskUpdate[500])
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
  @ApiResponse(contentResponse.taskGetOne[200])
  @ApiResponse(contentResponse.taskGetOne[404])
  @ApiResponse(contentResponse.taskGetOne[500])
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
  @ApiResponse(contentResponse.issueCreate[200])
  @ApiResponse(contentResponse.issueCreate[403])
  @ApiResponse(contentResponse.issueCreate[404])
  @ApiResponse(contentResponse.issueCreate[500])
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
  @ApiResponse(contentResponse.issueGetOne[200])
  @ApiResponse(contentResponse.issueGetOne[404])
  @ApiResponse(contentResponse.issueGetOne[500])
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
  @ApiResponse(contentResponse.issueUpdate[200])
  @ApiResponse(contentResponse.issueUpdate[403])
  @ApiResponse(contentResponse.issueUpdate[404])
  @ApiResponse(contentResponse.issueUpdate[500])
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
  @ApiResponse(contentResponse.getList[200])
  @ApiResponse(contentResponse.getList[404])
  @ApiResponse(contentResponse.getList[500])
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
