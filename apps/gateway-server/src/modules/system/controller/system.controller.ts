// ** Nest Imports
import {
  Body,
  Controller,
  Get,
  Inject,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Custom Imports
import {
  SystemResponse,
  SystemAlarmResponseDto,
  SystemFaqResponseDto,
  SystemLanguageResponseDto,
  SystemThemeResponseDto,
} from 'common-nestjs';
import { RequestUserUpdateDto } from 'common-nestjs';
import { RequestSystemUpdateThemeDto } from 'common-nestjs';
import { RequestSystemUpdateAlarmDto } from 'common-nestjs';
import { RequestSystemUpdateLanguageDto } from 'common-nestjs';
import { User } from 'common-nestjs';
import { GetUser } from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

// ** Utils Imports
import { CommonResponse } from 'common-nestjs';

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';

@ApiTags('System')
@ApiBearerAuth('access-token')
@UseGuards(JwtAccessGuard)
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/system', version: '1' })
export default class SystemController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: '테마 조회' })
  @ApiResponse({ type: SystemThemeResponseDto })
  @ApiResponse(SystemResponse.findUserTheme[200])
  @ApiResponse(SystemResponse.findUserTheme[404])
  @Get('/theme')
  public async findTheme(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('setting.find.theme', user)
      .toPromise();

    return CommonResponse.createResponse<SystemThemeResponseDto>({
      data,
      message: '테마 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '테마 수정' })
  @ApiBody({ type: RequestSystemUpdateThemeDto })
  @ApiResponse({ type: SystemThemeResponseDto })
  @ApiResponse(SystemResponse.findUserTheme[200])
  @ApiResponse(SystemResponse.findUserTheme[404])
  @Patch('/theme')
  public async updateTheme(
    @GetUser() user: User,
    @Body() dto: RequestSystemUpdateThemeDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('setting.update.theme', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<SystemThemeResponseDto>({
      data,
      message: '테마 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '푸시알림 조회' })
  @ApiResponse({ type: SystemAlarmResponseDto })
  @ApiResponse(SystemResponse.findUserAlarm[200])
  @ApiResponse(SystemResponse.findUserAlarm[404])
  @Get('/alarm')
  public async findAlarm(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('setting.find.alarm', user)
      .toPromise();

    return CommonResponse.createResponse<SystemAlarmResponseDto>({
      data: data,
      message: '푸시알림 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '푸시알림 수정' })
  @ApiBody({ type: RequestSystemUpdateAlarmDto })
  @ApiResponse(SystemResponse.updateUserAlarm[200])
  @ApiResponse(SystemResponse.updateUserAlarm[400])
  @ApiResponse(SystemResponse.updateUserAlarm[404])
  @Patch('/alarm')
  public async updateAlarm(
    @GetUser() user: User,
    @Body() dto: RequestSystemUpdateAlarmDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('setting.update.alarm', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '푸시알림 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '언어 조회' })
  @ApiResponse({ type: SystemLanguageResponseDto })
  @ApiResponse(SystemResponse.findUserLanguage[200])
  @ApiResponse(SystemResponse.findUserLanguage[404])
  @Get('/language')
  public async findLanguage(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('setting.find.language', user)
      .toPromise();

    return CommonResponse.createResponse<SystemLanguageResponseDto>({
      data,
      message: '언어 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '언어 수정' })
  @ApiBody({ type: RequestSystemUpdateLanguageDto })
  @ApiResponse({ type: SystemLanguageResponseDto })
  @ApiResponse(SystemResponse.updateUserLanguage[200])
  @ApiResponse(SystemResponse.updateUserLanguage[400])
  @ApiResponse(SystemResponse.updateUserLanguage[404])
  @Patch('/language')
  public async updateLanguage(
    @GetUser() user: User,
    @Body() dto: RequestSystemUpdateLanguageDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('setting.update.language', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<SystemLanguageResponseDto>({
      data,
      message: '언어 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: 'FAQ 리스트 조회' })
  @ApiResponse({ type: SystemFaqResponseDto })
  @ApiResponse(SystemResponse.findFaqList[200])
  @Get('/faq')
  public async findAllFaq(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('setting.find.all.faq', user)
      .toPromise();

    return CommonResponse.createResponse<SystemFaqResponseDto>({
      data,
      message: 'FAQ 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '최신 버전 조회' })
  @Get('/version')
  public async findLatestVersion(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('setting.find.latestversion', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '최신 버전 조회 성공',
      statusCode: 200,
    });
  }
}
