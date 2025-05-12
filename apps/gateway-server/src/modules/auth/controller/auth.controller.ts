// ** Nest Imports
import { Body, Controller, Delete, Get, Inject, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { CommonResponse, GetUser, User } from 'common-nestjs';

// ** Custom Imports
import AuthService from '../service/auth.service';

// ** Swagger Imports
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

// ** Utils Imports
import { GoogleAuthGuard } from '../passport/\bauth.google.guard';
import JwtAccessGuard from '../passport/auth.jwt-access.guard';

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';
import { RequestUserLoginDto } from 'common-nestjs';
import { RequestUserSaveDto } from 'common-nestjs';
import { RequestSendVerificationCodeDto } from 'common-nestjs';
import { RequestVerifyCodeDto } from 'common-nestjs';
import { RequestUserPasswordDto } from 'common-nestjs';

@ApiTags('Auth')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/auth', version: '1' })
export default class AuthController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
    @Inject('TASK_SERVICE') private readonly taskServiceClient: ClientProxy,
    private readonly authService: AuthService,
  ) {}

  @ApiOperation({ summary: '회원가입' })
  @ApiBody({ type: RequestUserSaveDto })
  @Post('/')
  public async save(@Body() dto: RequestUserSaveDto): Promise<any> {
    const data = await this.userServiceClient
      .send('user.save', dto)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '회원가입 완료',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '로그인' })
  @ApiBody({ type: RequestUserLoginDto })
  @Post('/login')
  public async login(@Body() dto: RequestUserLoginDto): Promise<any> {
    const user = await this.userServiceClient
      .send('user.login', dto)
      .toPromise();

    const token = this.authService.generateToken({
      userId: user.userId.userId,
      email: user.email,
    });

    return CommonResponse.createResponse({
      data: {
        token,
        email: user.email,
        userId: user.userId.userId,
      },
      message: '로그인 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: ' Google OAuth 로그인 페이지' })
  @UseGuards(GoogleAuthGuard)
  @Get('/google')
  public async googleAuth() {}

  @ApiOperation({ summary: '구글 로그인 콜백' })
  @UseGuards(GoogleAuthGuard)
  @Get('/google/callback')
  public async googleAuthCallback(@Req() req: any): Promise<any> {
    const user: RequestUserLoginDto = {
      googleKey: req.user.googleKey,
      email: req.user.email,
      password: '',
    };

    const response = await this.userServiceClient
      .send('user.google.login', user)
      .toPromise()
      .catch(() => null);

    if (!response) {
      return CommonResponse.createResponse({
        data: {
          googleKey: user.googleKey,
          email: user.email,
        },
        message: '회원가입 필요',
        statusCode: 200,
      });
    }

    const token = this.authService.generateToken({
      userId: response.userId,
      email: response.email,
    });

    return CommonResponse.createResponse({
      data: {
        token,
        email: user.email,
        userId: response.userId,
      },
      message: '구글 로그인 성공',
      statusCode: 200,
    });
  }


  @ApiOperation({ summary: '로그아웃' })
  @Post('/logout')
  public async logout(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('user.logout', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '로그아웃 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '비밀번호 변경' })
  @ApiBody({ type: RequestVerifyCodeDto })
  @UseGuards(JwtAccessGuard)
  @Patch('/')
  public async updatePassword(
    @GetUser() user: User,
    @Body() dto: RequestUserPasswordDto,
  ): Promise<any> {
    const response = await this.userServiceClient
      .send('user.update.password', {
        dto,
        userId: user.userId,
      })
      .toPromise();

    return CommonResponse.createResponse({
      data: {
        email: response.email,
      },
      message: ' 비밀번호 변경 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '회원 탈퇴' })
  @Delete('/')
  public async softDelete(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('user.softdelete', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '회원 탈퇴 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '이메일 인증번호 발송' })
  @ApiBody({ type: RequestSendVerificationCodeDto })
  @Post('/send/verificationCode')
  public async sendVerificationCode(
    @Body() dto: RequestSendVerificationCodeDto,
  ): Promise<any> {
    const verification = await this.userServiceClient
      .send('user.send.verification.code', dto)
      .toPromise();

    return CommonResponse.createResponse({
      data: {
        email: verification.email,
      },
      message: '인증번호 발송 완료',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '이메일 인증번호 검증' })
  @ApiBody({ type: RequestVerifyCodeDto })
  @Post('/verifyCode')
  public async verifyCode(
    @Body() dto: RequestSendVerificationCodeDto,
  ): Promise<any> {
    const verification = await this.userServiceClient
      .send('user.verify.code', dto)
      .toPromise();

    return CommonResponse.createResponse({
      data: {
        email: verification.email,
        code: verification.code,
      },
      message: '인증번호 확인 성공',
      statusCode: 200,
    });
  }
}
