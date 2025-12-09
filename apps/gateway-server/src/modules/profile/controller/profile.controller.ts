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
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';

// ** Custom Imports
import {
  ProfileResponse,
  ProfileResponseDto,
  ProfilesResponseDto,
  ProfileStayTimeListResponseDto,
  ProfileStayTimeResponseDto,
  RequestPagingDto,
  RequestProfileImageDto,
  RequestProfileStayTimeSaveDto,
} from 'common-nestjs';
import { RequestProfileSaveDto } from 'common-nestjs';
import { RequestProfileUpdateDto } from 'common-nestjs';
import { User } from 'common-nestjs';
import { GetUser } from 'common-nestjs';

// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

// ** Utils Imports
import { CommonResponse } from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';

@ApiTags('Profile')
@ApiBearerAuth('access-token')
@UseGuards(JwtAccessGuard)
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/profile', version: '1' })
export default class ProfileController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: '프로필 이미지 저장' })
  @UseInterceptors(FileInterceptor('profileImage'))
  @ApiBody({ type: RequestProfileImageDto })
  @ApiResponse(ProfileResponse.updateProfileImage[200])
  @ApiResponse(ProfileResponse.updateProfileImage[404])
  @Patch('/image')
  public async updateProfileImage(
    @GetUser() user: User,
    @Body() dto: RequestProfileImageDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.update.profileImage', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로필 이미지 저장 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로필 저장' })
  @ApiResponse(ProfileResponse.saveProfile[200])
  @ApiResponse(ProfileResponse.saveProfile[400])
  @ApiResponse(ProfileResponse.saveProfile[404])
  @ApiResponse(ProfileResponse.saveProfile[409])
  @ApiBody({ type: RequestProfileSaveDto })
  @Post('/')
  public async save(
    @GetUser() user: User,
    @Body() dto: RequestProfileSaveDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.save', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<ProfileResponseDto>({
      data,
      message: '프로필 저장 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로필 수정' })
  @ApiBody({ type: RequestProfileUpdateDto })
  @ApiResponse(ProfileResponse.updateProfile[200])
  @ApiResponse(ProfileResponse.updateProfile[400])
  @ApiResponse(ProfileResponse.updateProfile[404])
  @Patch('/')
  public async update(
    @GetUser() user: User,
    @Body() dto: RequestProfileUpdateDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.update', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<ProfileResponseDto>({
      data,
      message: '프로필 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '내 프로필 공개여부 수정' })
  @ApiResponse(ProfileResponse.updateIsProfile[200])
  @ApiResponse(ProfileResponse.updateIsProfile[404])
  @Patch('/isProfile')
  public async updateIsProfile(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.update.is.profile', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '내 프로필 공개여부 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 프로필 정보 전체 조회' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: '페이지 번호',
  })
  @ApiQuery({
    name: 'pageSize',
    required: false,
    type: Number,
    description: '페이지당 항목 수',
  })
  @ApiResponse({ type: ProfilesResponseDto, isArray: true })
  @Get('/')
  public async findAll(
    @GetUser() user: User,
    @Query() paging: RequestPagingDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.find.all', { user, paging })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 프로필 정보 전체 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '내 프로필 정보 조회' })
  @ApiResponse(ProfileResponse.findOneProfile[200])
  @ApiResponse(ProfileResponse.findOneProfile[404])
  @Get('/me')
  public async findMe(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.find.one.me', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '내 프로필 정보 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '내 프로필 스펙 요약 정보 조회' })
  @Get('/summary')
  public async findSummary(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.find.one.summary', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '내 프로필 스펙 요약 정보 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로필 체류시간 리스트 조회' })
  @ApiResponse({ type: ProfileStayTimeListResponseDto, isArray: true })
  @Get('/stayTime')
  public async findListStayTime(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.stay.time.find.list', user)
      .toPromise();
    return CommonResponse.createResponse<ProfileStayTimeListResponseDto>({
      data,
      message: '프로필 체류시간 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 프로필 정보 단일 조회' })
  @ApiResponse({ type: ProfileResponseDto })
  @Get('/:profileId')
  public async findOne(
    @GetUser() user: User,
    @Param('profileId') profileId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.find.one', { user, profileId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 프로필 정보 단일 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 프로필 최소정보(이름, 프로필명) 조회' })
  @Get('/simple/:profileId')
  public async findSimple(
    @GetUser() user: User,
    @Param('profileId') profileId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.find.one.simple', { user, profileId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 프로필 최소정보(이름, 프로필명) 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 기술 스택 조회' })
  @Get('/stack')
  public async findAllStack(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.find.all.stack', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 기술 스택 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로필 검색' })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: '페이지 번호',
  })
  @ApiQuery({
    name: 'pageSize',
    required: false,
    type: Number,
    description: '페이지당 항목 수',
  })
  @ApiQuery({ name: 'keyword', required: true, type: String })
  @ApiResponse({ type: ProfilesResponseDto, isArray: true })
  @Get('/search/keyword')
  public async searchProfileByKeyword(
    @GetUser() user: User,
    @Query('keyword') keyword: string,
    @Query() paging: RequestPagingDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.search.keyword', { user, keyword, paging })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로필 검색 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로필 최근 검색어 조회' })
  @ApiResponse(ProfileResponse.findRecentSearchKeywordList[200])
  @Get('/search/list')
  public async findSearchKeyword(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.find.all.search', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로필 최근 검색어 조회 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로필 최근 검색어 삭제' })
  @ApiResponse(ProfileResponse.softDeleteSearchKeywordList[200])
  @ApiResponse(ProfileResponse.softDeleteSearchKeywordList[404])
  @Delete('/search/:keywordId')
  public async softDeleteSearchKeyword(
    @GetUser() user: User,
    @Param('keywordId') keywordId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.soft.delete.search', { user, keywordId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로필 최근 검색어 조회 삭제 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로필 검색어 유사 단어 조회' })
  @ApiResponse(ProfileResponse.findSimilarSearchKeywordList[200])
  @Get('/search/similarKeyword')
  public async findSimilarKeywords(
    @GetUser() user: User,
    @Query('keyword') keyword: string,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.find.keyword', { user, keyword })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로필 최근 검색어 조회 삭제 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로필 체류시간 생성' })
  @ApiBody({ type: RequestProfileStayTimeSaveDto })
  @ApiResponse({ type: ProfileStayTimeResponseDto })
  @Post('/stayTime')
  public async saveProfileStayTime(
    @GetUser() user: User,
    @Body() dto: RequestProfileStayTimeSaveDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.stay.time.save', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<ProfileStayTimeResponseDto>({
      data,
      message: '프로필 체류시간 생성 성공',
      statusCode: 200,
    });
  }
}
