// ** Nest Imports
import { Body, Controller, Get, Inject, Param, Patch, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';

// ** Custom Imports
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

@ApiTags('Interaction')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/interaction', version: '1' })
export default class InteractionController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: 'Engineer 프로필 관심 등록/취소' })
  @Post('/like/profile')
  public async saveLike(
    @GetUser() user: User,
    @Body() profileId: RequestProfileLikeDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('like.save.profile', { user, profileId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 프로필 관심 등록/취소 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 관심 프로필 리스트 조회' })
  @Get('/like/profile')
  public async findAllLike(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('like.findall.profile', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 관심 프로필 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 프로필 차단 등록/취소' })
  @Post('/block/profile')
  public async saveBlock(
    @GetUser() user: User,
    @Param() dto: RequestProfileBlockDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('block.save.profile', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 프로필 관심 등록/취소 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 차단 프로필 리스트 조회' })
  @Get('/block/profile')
  public async findAllBlock(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('block.findall.profile', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 차단 프로필 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 프로필 신고 등록' })
  @Post('/report/profile')
  public async saveReport(
    @GetUser() user: User,
    @Param() dto: RequestProfileReportDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('report.save.profile', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 프로필 신고 등록 성공',
      statusCode: 200,
    });
  }
  
}
