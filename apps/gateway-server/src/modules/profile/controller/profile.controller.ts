// ** Nest Imports
import { Body, Controller, Get, Inject, Param, Patch, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';

// ** Custom Imports
import { RequestProfileImageDto } from 'common-nestjs';
import { RequestProfileSaveDto } from 'common-nestjs';
import { RequestProfileUpdateDto } from 'common-nestjs';
import { RequestProfileLikeDto } from 'common-nestjs';
import { RequestProfileBlockDto } from 'common-nestjs';
import { RequestProfileReportDto } from 'common-nestjs';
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
    @Param() profileId: number,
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
  public async findOneMe(@GetUser() user: User): Promise<any> {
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
  public async findOneSummary(@GetUser() user: User): Promise<any> {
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
  public async findOneSimple(
    @GetUser() user: User,
    @Param() profileId: number,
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

  @ApiOperation({ summary: 'Engineer 프로필 관심 등록/취소' })
  @Post('/like')
  public async saveLike(
    @GetUser() user: User,
    @Body() profileId: RequestProfileLikeDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.like.save.', { user, profileId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 프로필 관심 등록/취소 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 관심 프로필 리스트 조회' })
  @Get('/like')
  public async findAllLike(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.like.findall', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 관심 프로필 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 프로필 차단 등록/취소' })
  @Post('/block')
  public async saveBlock(
    @GetUser() user: User,
    @Param() dto: RequestProfileBlockDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.block.save.', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 프로필 관심 등록/취소 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 차단 프로필 리스트 조회' })
  @Get('/block')
  public async findAllBlock(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.block.findall', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 차단 프로필 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 프로필 신고 등록' })
  @Post('/Report')
  public async saveReport(
    @GetUser() user: User,
    @Param() dto: RequestProfileReportDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('profile.report.save.', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 프로필 신고 등록 성공',
      statusCode: 200,
    });
  }
}
