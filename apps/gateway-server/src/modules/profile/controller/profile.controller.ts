// ** Nest Imports
import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, Query, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';

// ** Custom Imports
import { RequestProfileImageDto } from 'common-nestjs';
import { RequestProfileSaveDto } from 'common-nestjs';
import { RequestProfileUpdateDto } from 'common-nestjs';
import { User } from 'common-nestjs';
import { GetUser } from 'common-nestjs';

// ** Swagger Imports
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags, } from '@nestjs/swagger';

// ** Utils Imports
import { CommonResponse } from 'common-nestjs';

// ** Response Imports
import {createServerExceptionResponse, createUnauthorizedResponse,} from 'common-nestjs';
import { plainToInstance } from 'class-transformer';

@ApiTags('Profile')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/profile', version: '1' })
export default class ProfileController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: '프로필 이미지 저장' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('profileImage'))
  @ApiBody({ type: RequestProfileImageDto })
  @Patch('/')
  public async updateProfileImage(
    @GetUser() user: User,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.save.profileImage', {
        user,
        file: {
          buffer: file.buffer,
          originalname: file.originalname,
          mimetype: file.mimetype,
        },
      })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로필 이미지 저장 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로필 저장' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('profileImage'))
  @ApiBody({ type: RequestProfileSaveDto })
  @Post('/')
  public async save(
    @GetUser() user: User,
    @Body() dtoRaw: string,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<any> {
    const dto = plainToInstance(RequestProfileSaveDto, JSON.parse(dtoRaw));

    const payload: any = { user, dto };
    if (file) {
      payload.file = {
        buffer: file.buffer,
        originalname: file.originalname,
        mimetype: file.mimetype,
      };
    }

    const data = await this.userServiceClient
      .send('profile.save', payload)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로필 저장 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로필 수정' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('profileImage'))
  @ApiBody({ type: RequestProfileUpdateDto })
  @Patch('/')
  public async update(
    @GetUser() user: User,
    @Body() dtoRaw: string,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<any> {
    const dto = plainToInstance(RequestProfileUpdateDto, JSON.parse(dtoRaw));

    const payload: any = { user, dto };
    if (file) {
      payload.file = {
        buffer: file.buffer,
        originalname: file.originalname,
        mimetype: file.mimetype,
      };
    }

    const data = await this.userServiceClient
      .send('profile.update', payload)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로필 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '내 프로필 공개여부 수정' })
  @Patch('/isProfile')
  public async updateIsProfile(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.update.isprofile', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '내 프로필 공개여부 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 프로필 정보 전체 조회' })
  @Get('/')
  public async findAll(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.findall', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 프로필 정보 전체 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 프로필 정보 단일 조회' })
  @Get('/:profileId')
  public async findOne(
    @GetUser() user: User,
    @Param('profileId') profileId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.findone', { user, profileId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 프로필 정보 단일 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '내 프로필 정보 조회' })
  @Get('/me')
  public async findMe(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.findone.me', user)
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
      .send('profile.findone.summary', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '내 프로필 스펙 요약 정보 조회 성공',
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
      .send('profile.findone.simple', { user, profileId })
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
      .send('profile.findall.stack', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 기술 스택 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로필 최근 검색어 조회' })
  @Get('/search')
  public async findSearchKeyword(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.findall.search', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로필 최근 검색어 조회 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로필 최근 검색어 삭제' })
  @Delete('/search/:keywordId')
  public async softDeleteSearchKeyword(
    @GetUser() user: User,
    @Param('keywordId') keywordId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.softdelete.search', { user, keywordId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로필 최근 검색어 조회 삭제 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로필 검색어 유사 단어 조회' })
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
}
