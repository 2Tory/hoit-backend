// ** Nest Imports
import { Body, Controller, Inject, Post, UseGuards } from '@nestjs/common';
import {
  CommonResponse,
  ContentGetResponseDto,
  createServerExceptionResponse,
  createUnauthorizedResponse,
  GetUser,
  TaskCreateDto,
  TaskGetOneDto,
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
@Controller({ path: '/', version: '1' })
export default class ContentController {
  constructor(
    @Inject('TASK_SERVICE') private readonly taskServiceClient: ClientProxy,
  ) {}

  @Post('/create/task')
  @ApiOperation({ summary: '업무 생성' })
  @ApiBody({ type: TaskCreateDto })
  @ApiResponse({ type: ContentGetResponseDto })
  public async createTask(
    @GetUser() user: User,
    @Body() dto: TaskCreateDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('content.create', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<ContentGetResponseDto>({
      data: result,
      message: '업무 생성 성공',
      statusCode: 200,
    });
  }

  @Post('/update/task')
  @ApiOperation({ summary: '업무 수정' })
  @ApiBody({ type: TaskUpdateDto })
  @ApiResponse({ type: ContentGetResponseDto })
  public async updateTask(
    @GetUser() user: User,
    @Body() dto: TaskUpdateDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('content.update', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<ContentGetResponseDto>({
      data: result,
      message: '업무 수정 성공',
      statusCode: 200,
    });
  }

  @Post('/get/task')
  @ApiOperation({ summary: '업무 조회' })
  @ApiBody({ type: TaskGetOneDto })
  @ApiResponse({ type: ContentGetResponseDto })
  public async getTask(
    @GetUser() user: User,
    @Body() dto: TaskGetOneDto,
  ): Promise<any> {
    const result = await this.taskServiceClient
      .send('content.get.one', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<ContentGetResponseDto>({
      data: result,
      message: '업무 조회 성공',
      statusCode: 200,
    });
  }
}
