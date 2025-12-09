// ** Nest Imports
import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';

// ** Custom Imports
import {
  BlockProjectResponseDto,
  InteractionResponse,
  LikeProfileResponseDto,
  LikeProjectResponseDto,
  RequestProfileLikeDto,
} from 'common-nestjs';
import { RequestProfileBlockDto } from 'common-nestjs';
import { RequestProfileReportDto } from 'common-nestjs';
import { RequestProjectLikeDto } from 'common-nestjs';
import { RequestProjectBlockDto } from 'common-nestjs';
import { RequestProjectReportDto } from 'common-nestjs';
import { User } from 'common-nestjs';
import { GetUser } from 'common-nestjs';

// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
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

@ApiTags('Interaction')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@UseGuards(JwtAccessGuard)
@ApiBearerAuth('access-token')
@Controller({ path: '/interaction', version: '1' })
export default class InteractionController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: 'Engineer 프로필 관심 등록 및 취소' })
  @ApiResponse(InteractionResponse.likeProfile[200])
  @ApiResponse(InteractionResponse.likeProfile[201])
  @ApiResponse(InteractionResponse.likeProfile[404])
  @ApiResponse(InteractionResponse.likeProfile[409])
  @ApiResponse(InteractionResponse.likeProfile[500])
  @Post('/like/profile')
  public async saveLikeProfile(
    @GetUser() user: User,
    @Body() dto: RequestProfileLikeDto,
  ): Promise<any> {
    const code = await this.userServiceClient
      .send('like.save.profile', { user, dto })
      .toPromise();

    const message =
      code === 'save'
        ? '프로젝트 관심 등록 완료'
        : '프로젝트 관심 등록 취소 완료';

    return CommonResponse.createResponseMessage({
      message,
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 관심 프로필 리스트 조회' })
  @ApiResponse({ type: LikeProfileResponseDto })
  @ApiResponse(InteractionResponse.findLikeProfileList[200])
  @ApiResponse(InteractionResponse.findLikeProfileList[500])
  @Get('/like/profile')
  public async findAllLikeProfile(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('like.find.all.profile', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 관심 프로필 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 프로필 차단 등록' })
  @ApiResponse(InteractionResponse.blockProfile[200])
  @ApiResponse(InteractionResponse.blockProfile[201])
  @ApiResponse(InteractionResponse.blockProfile[404])
  @ApiResponse(InteractionResponse.blockProfile[409])
  @ApiResponse(InteractionResponse.blockProfile[500])
  @Post('/block/profile')
  public async saveBlockProfile(
    @GetUser() user: User,
    @Body() dto: RequestProfileBlockDto,
  ): Promise<any> {
    const code = await this.userServiceClient
      .send('block.save.profile', { user, dto })
      .toPromise();

    const message =
      code === 'save'
        ? 'Engineer 프로필 차단 등록 완료'
        : 'Engineer 프로필 차단 등록 취소 완료';

    return CommonResponse.createResponseMessage({
      message,
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 차단 프로필 리스트 조회' })
  @ApiResponse(InteractionResponse.findBlockProfileList[200])
  @ApiResponse(InteractionResponse.findBlockProfileList[500])
  @Get('/block/profile')
  public async findAllBlockProfile(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('block.find.all.profile', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: 'Engineer 차단 프로필 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'Engineer 프로필 신고 등록' })
  @ApiResponse(InteractionResponse.reportProfile[200])
  @ApiResponse(InteractionResponse.reportProfile[404])
  @ApiResponse(InteractionResponse.reportProfile[500])
  @Post('/report/profile')
  public async saveReportProfile(
    @GetUser() user: User,
    @Body() dto: RequestProfileReportDto,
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

  @ApiOperation({ summary: '프로젝트 관심 등록 및 취소' })
  @ApiResponse(InteractionResponse.likeProject[200])
  @ApiResponse(InteractionResponse.likeProject[201])
  @ApiResponse(InteractionResponse.likeProject[404])
  @ApiResponse(InteractionResponse.likeProject[409])
  @ApiResponse(InteractionResponse.likeProject[500])
  @Post('/like/project')
  public async saveLikeProject(
    @GetUser() user: User,
    @Body() dto: RequestProjectLikeDto,
  ): Promise<any> {
    const code = await this.userServiceClient
      .send('like.save.project', { user, dto })
      .toPromise();

    const message =
      code === 'save'
        ? '프로젝트 관심 등록 완료'
        : '프로젝트 관심 등록 취소 완료';

    return CommonResponse.createResponseMessage({
      message,
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: ' 관심 프로젝트 리스트 조회' })
  @ApiResponse(InteractionResponse.findLikeProjectList[200])
  @ApiResponse(InteractionResponse.findLikeProjectList[500])
  @ApiResponse({ type: LikeProjectResponseDto })
  @Get('/like/project')
  public async findAllLike(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('like.find.all.project', user)
      .toPromise();

    return CommonResponse.createResponse<LikeProjectResponseDto>({
      data,
      message: '관심 프로젝트 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 차단 등록' })
  @ApiResponse(InteractionResponse.blockProject[200])
  @ApiResponse(InteractionResponse.blockProject[201])
  @ApiResponse(InteractionResponse.blockProject[404])
  @ApiResponse(InteractionResponse.blockProject[409])
  @ApiResponse(InteractionResponse.blockProject[500])
  @Post('/block/project')
  public async saveBlockProject(
    @GetUser() user: User,
    @Body() dto: RequestProjectBlockDto,
  ): Promise<any> {
    const code = await this.userServiceClient
      .send('block.save.project', { user, dto })
      .toPromise();

    const message =
      code === 'save'
        ? '프로젝트 차단 등록 완료'
        : '프로젝트 차단 등록 취소 완료';

    return CommonResponse.createResponseMessage({
      message,
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 차단 리스트 조회' })
  @ApiResponse({ type: BlockProjectResponseDto })
  @ApiResponse(InteractionResponse.findBlockProjectList[200])
  @ApiResponse(InteractionResponse.findBlockProjectList[500])
  @Get('/block/project')
  public async findAllBlockProject(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('block.find.all.project', user)
      .toPromise();

    return CommonResponse.createResponse<BlockProjectResponseDto>({
      data,
      message: '프로젝트 차단 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 신고 등록' })
  @ApiResponse(InteractionResponse.reportProject[200])
  @ApiResponse(InteractionResponse.reportProject[404])
  @ApiResponse(InteractionResponse.reportProject[500])
  @Post('/report/project')
  public async saveReportProject(
    @GetUser() user: User,
    @Body() dto: RequestProjectReportDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('report.save.project', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 신고 등록 성공',
      statusCode: 200,
    });
  }
}
