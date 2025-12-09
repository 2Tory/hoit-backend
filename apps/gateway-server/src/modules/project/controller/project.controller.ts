// ** Nest Imports
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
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
  ListProjectResponseDto,
  MyProjectListResponse,
  ParticipatingProjectListResponse,
  ProjectDetailResponse,
  ProjectPartCreateRequestDto,
  ProjectResponse,
  ProjectResponses,
  ProjectSearchKeywordListResponsDto,
  ProjectSearchResponseDto,
  ProjectSettingUpdateDto,
  ProjectStatus,
  ProjectStayTimeListResponseDto,
  ProjectStayTimeResponseDto,
  RequestProjectSaveDto,
  RequestProjectStayTimeSaveDto,
  RequestProjectTemporarySaveDto,
  RequestProjectUpdateDto,
  SimilarKeywordListResponseDto,
  User,
} from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

@ApiTags('Project')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@UseGuards(JwtAccessGuard)
@ApiBearerAuth('access-token')
@Controller({ path: '/project', version: '1' })
export default class ProjectController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: '프로젝트 저장' })
  @ApiBody({ type: RequestProjectSaveDto })
  @ApiResponse(ProjectResponses.save[200])
  @ApiResponse(ProjectResponses.save[500])
  @Post('/')
  public async save(
    @GetUser() user: User,
    @Body() dto: RequestProjectSaveDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.save', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 저장 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'WBS 프로젝트 저장' })
  @ApiBody({ type: RequestProjectTemporarySaveDto })
  @ApiResponse(ProjectResponses.save[200])
  @ApiResponse(ProjectResponses.save[500])
  @Post('/wbs')
  public async saveWbs(
    @GetUser() user: User,
    @Body() dto: RequestProjectTemporarySaveDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('wbs.project.save', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'WBS 프로젝트 저장 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'WBS 프로젝트 임시 저장' })
  @ApiBody({ type: RequestProjectTemporarySaveDto })
  @ApiResponse(ProjectResponses.save[200])
  @ApiResponse(ProjectResponses.save[500])
  @Post('/wbs/temporary')
  public async saveTemporary(
    @GetUser() user: User,
    @Body() dto: RequestProjectTemporarySaveDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('wbs.project.save.temporary', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'WBS 프로젝트 임시 저장 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 수정' })
  @ApiBody({ type: RequestProjectUpdateDto })
  @ApiResponse(ProjectResponses.update[200])
  @ApiResponse(ProjectResponses.update[403])
  @ApiResponse(ProjectResponses.update[404])
  @ApiResponse(ProjectResponses.update[500])
  @Patch('/')
  public async update(
    @GetUser() user: User,
    @Body() dto: RequestProjectUpdateDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.update', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 삭제' })
  @ApiResponse(ProjectResponses.delete[200])
  @ApiResponse(ProjectResponses.delete[403])
  @ApiResponse(ProjectResponses.delete[404])
  @ApiResponse(ProjectResponses.delete[500])
  @Delete('/:projectId')
  public async softDelete(
    @GetUser() user: User,
    @Param('projectId') projectId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.soft.delete', { user, projectId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 삭제 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '내가 생성한 프로젝트 리스트 전체 조회' })
  @ApiResponse({ type: MyProjectListResponse, isArray: true })
  @Get('/me')
  public async findAllMe(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('project.find.all.me', { user })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '내가 생성한 프로젝트 리스트 전체 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 리스트 전체 조회' })
  @ApiResponse({ type: ListProjectResponseDto, isArray: true })
  @Get('/')
  public async findAll(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('project.find.all', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 리스트 전체 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'WBS 프로젝트 리스트 전체 조회' })
  @ApiResponse({ type: ListProjectResponseDto, isArray: true })
  @Get('/wbs')
  public async findAllWbs(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('project.find.all.wbs', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'WBS 프로젝트 리스트 전체 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 체류시간 리스트 조회' })
  @ApiResponse({ type: ProjectStayTimeListResponseDto, isArray: true })
  @Get('/stayTime')
  public async findAverageStayTime(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('project.stay.time.find.list', { user })
      .toPromise();
    return CommonResponse.createResponse<ProjectStayTimeListResponseDto>({
      data,
      message: '프로젝트 체류시간 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 단일 조회' })
  @ApiResponse({ type: ProjectDetailResponse })
  @Get('/:projectId')
  public async findOne(
    @GetUser() user: User,
    @Param('projectId') projectId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.find.one', { user, projectId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 단일 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({
    summary: '프로젝트 간단정보(프로젝트명, 수정일, 모집 포지션) 조회',
  })
  @Get('/simple/:projectId')
  public async findSimple(
    @GetUser() user: User,
    @Param('projectId') projectId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.find.simple', { user, projectId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 간단정보(프로젝트명, 수정일, 모집 포지션) 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '참여중인 프로젝트 리스트 조회' })
  @ApiResponse({ type: ParticipatingProjectListResponse, isArray: true })
  @Get('/my/participating')
  public async findAllParticipating(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('project.find.all.participating', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '참여중인 프로젝트 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 검색' })
  @ApiResponse({ type: ProjectSearchResponseDto, isArray: true })
  @ApiQuery({ name: 'keyword', required: false, type: String })
  @Get('/search/keyword')
  public async searchProjectByKeyword(
    @GetUser() user: User,
    @Query('keyword') keyword: string,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.search.keyword', { user, keyword })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 검색 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 최근 검색어 조회' })
  @ApiResponse({ type: ProjectSearchKeywordListResponsDto, isArray: true })
  @Get('/search/list')
  public async findSearchKeyword(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('project.find.all.search', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 최근 검색어 조회 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 최근 검색어 삭제' })
  @ApiResponse(ProjectResponses.deleteSearchKeyword[200])
  @ApiResponse(ProjectResponses.deleteSearchKeyword[404])
  @ApiResponse(ProjectResponses.deleteSearchKeyword[500])
  @Delete('/search/:keywordId')
  public async softDeleteSearchKeyword(
    @GetUser() user: User,
    @Param('keywordId') keywordId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.soft.delete.search.keyword', { user, keywordId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 최근 검색어 조회 삭제 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 검색어 유사 단어 조회' })
  @ApiResponse({ type: SimilarKeywordListResponseDto })
  @Get('/search/similarKeyword')
  public async findSimilarKeywords(
    @GetUser() user: User,
    @Query('keyword') keyword: string,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.find.keyword', { user, keyword })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 유사 검색어 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 세팅 리스트 조회' })
  @ApiResponse({ type: ProjectResponse, isArray: true })
  @Get('/:projectId/settings')
  public async findProjectSettings(
    @GetUser() user: User,
    @Param('projectId') projectId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.find.setting.internal', { user, projectId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 세팅 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 상태 변경' })
  @ApiBody({ schema: { example: { status: 'RECRUIT' } } })
  @Put('/:projectId/status')
  public async updateProjectStatus(
    @GetUser() user: User,
    @Param('projectId') projectId: number,
    @Body() dto: { status: ProjectStatus },
  ): Promise<any> {
    await this.userServiceClient
      .send('project.update.status.internal', { user, projectId, dto })
      .toPromise();

    return CommonResponse.createResponseMessage({
      message: '프로젝트 상태 변경 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 설정 수정' })
  @ApiBody({ type: ProjectSettingUpdateDto })
  @Put('/:projectId/settings')
  public async updateProjectSetting(
    @GetUser() user: User,
    @Param('projectId') projectId: number,
    @Body() dto: ProjectSettingUpdateDto,
  ): Promise<any> {
    await this.userServiceClient
      .send('project.update.setting.internal', { user, projectId, dto })
      .toPromise();

    return CommonResponse.createResponseMessage({
      message: '프로젝트 설정 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 작업 파트 삭제' })
  @Delete('/parts/:partId')
  public async deleteProjectPart(
    @GetUser() user: User,
    @Param('partId') partId: number,
  ): Promise<any> {
    await this.userServiceClient
      .send('project.soft.delete.part.internal', { user, partId })
      .toPromise();

    return CommonResponse.createResponseMessage({
      message: '프로젝트 작업 파트 삭제 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 작업 파트 생성' })
  @Post('/parts')
  public async createProjectPart(
    @GetUser() user: User,
    @Body() dto: ProjectPartCreateRequestDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.create.part.internal', {
        user,
        projectId: dto.projectId,
        part: dto.part,
      })
      .toPromise();

    return CommonResponse.createResponseMessage({
      message: '프로젝트 작업 파트 생성 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 체류시간 생성' })
  @ApiBody({ type: RequestProjectStayTimeSaveDto })
  @ApiResponse({ type: ProjectStayTimeResponseDto })
  @Post('/stayTime')
  public async saveProjectStayTime(
    @GetUser() user: User,
    @Body() dto: RequestProjectStayTimeSaveDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.stay.time.save', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<ProjectStayTimeResponseDto>({
      data,
      message: '프로젝트 체류시간 생성 성공',
      statusCode: 200,
    });
  }
}
