// ** Nest Imports
import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Module Imports
// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

// ** Response Imports
import {
  CommonResponse,
  createServerExceptionResponse,
  createUnauthorizedResponse,
  GetUser,
  RequestWbsCreateDto,
  RequestWbsUpdateDto,
  User,
  WbsChangeNameDto,
  WbsChangeNameResponseDto,
  WbsCreateResponseDto,
  WbsGetResponseDto,
  WbsResponseDto,
  wbsResponse,
} from 'common-nestjs';

// ** Utils Imports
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
  @ApiResponse(wbsResponse.findAll[200])
  @ApiResponse(wbsResponse.findAll[500])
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

  /**
   * 프로젝트 WBS 리스트 조회
   */
  @ApiOperation({ summary: '프로젝트 WBS 리스트 조회' })
  @ApiParam({ name: 'projectUid', description: '프로젝트 UID' })
  @ApiResponse(wbsResponse.findProjectWbsAll[200])
  @ApiResponse(wbsResponse.findProjectWbsAll[404])
  @ApiResponse(wbsResponse.findProjectWbsAll[500])
  @Get('/project/:projectUid')
  public async findProjectWbsAll(
    @GetUser() user: User,
    @Param('projectUid') projectUid: string,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('wbs.project.find.all', { user, projectUid })
      .toPromise();

    return CommonResponse.createResponse<WbsResponseDto>({
      data,
      message: '프로젝트 WBS 리스트 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * WBS 생성
   * @param user 사용자
   * @param dto WBS 생성 요청 DTO
   * @returns WBS 생성 성공 여부
   */
  @ApiOperation({ summary: 'WBS 생성' })
  @ApiBody({ type: RequestWbsCreateDto })
  @ApiResponse(wbsResponse.create[200])
  @ApiResponse(wbsResponse.create[403])
  @ApiResponse(wbsResponse.create[404])
  @ApiResponse(wbsResponse.create[500])
  @Post('/')
  public async create(
    @GetUser() user: User,
    @Body() dto: RequestWbsCreateDto,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('wbs.create', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<WbsCreateResponseDto>({
      data,
      message: 'WBS 생성 성공',
      statusCode: 200,
    });
  }

  /**
   * WBS 이름 수정
   * @param user 사용자
   * @param dto WBS 이름 수정 요청 DTO
   * @returns WBS 이름 수정 성공 여부
   */
  @ApiOperation({ summary: 'WBS 이름 수정' })
  @ApiBody({ type: WbsChangeNameDto })
  @ApiResponse(wbsResponse.changeName[200])
  @ApiResponse(wbsResponse.changeName[403])
  @ApiResponse(wbsResponse.changeName[404])
  @ApiResponse(wbsResponse.changeName[500])
  @Patch('/changeName/:wbsId')
  public async changeName(
    @GetUser() user: User,
    @Body() dto: WbsChangeNameDto,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('wbs.change.name', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<WbsChangeNameResponseDto>({
      data,
      message: 'WBS 이름 수정 성공',
      statusCode: 200,
    });
  }

  /**
   * WBS 조회
   * @param user 사용자
   * @param wbsId WBS ID
   * @param projectUid 프로젝트 UID
   * @returns WBS 정보
   */
  @Get('/:wbsId')
  @ApiOperation({ summary: 'WBS 조회' })
  @ApiParam({ name: 'wbsId', description: 'WBS ID' })
  @ApiQuery({ name: 'projectUid', description: '프로젝트 UID', required: true })
  @ApiResponse(wbsResponse.get[200])
  @ApiResponse(wbsResponse.get[404])
  @ApiResponse(wbsResponse.get[500])
  public async get(
    @GetUser() user: User,
    @Param('wbsId') wbsId: number,
    @Query('projectUid') projectUid: string,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('wbs.get', { user, dto: { projectUid, wbsId } })
      .toPromise();

    return CommonResponse.createResponse<WbsGetResponseDto>({
      data,
      message: 'WBS 조회 성공',
      statusCode: 200,
    });
  }

  /**
   * WBS 수정
   * @param user 사용자
   * @param dto WBS 수정 요청 DTO
   * @returns WBS 수정 성공 여부
   */
  @ApiOperation({ summary: 'WBS 수정' })
  @ApiBody({ type: RequestWbsUpdateDto })
  @ApiResponse(wbsResponse.update[200])
  @ApiResponse(wbsResponse.update[403])
  @ApiResponse(wbsResponse.update[404])
  @ApiResponse(wbsResponse.update[500])
  @Patch('/:wbsId')
  public async update(
    @GetUser() user: User,
    @Body() dto: RequestWbsUpdateDto,
  ): Promise<any> {
    const data = await this.taskServiceClient
      .send('wbs.update', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<WbsGetResponseDto>({
      data,
      message: 'WBS 수정 성공',
      statusCode: 200,
    });
  }
}
