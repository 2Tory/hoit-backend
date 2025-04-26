// ** Nest Imports
import { Body, Controller, Get, Inject, Patch, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Custom Imports

// ** Swagger Imports
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

// ** Utils Imports
import { CommonResponse } from 'common-nestjs';

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';

@ApiTags('Profile')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/profile', version: '1' })
export default class AuthController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: '프로필 이미지 수정' })
  // @ApiBody({ type: RequestUserSaveDto })
  @Post('/')
  public async save(@Body() dto: any): Promise<any> {
    const data = await this.userServiceClient
      .send('user.save', dto)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '회원가입 완료',
      statusCode: 200,
    });
  }

  // @ApiOperation({ summary: '로그인' })
  // @ApiBody({ type: RequestUserLoginDto })
  // @Post('/login')
  // public async login(@Body() dto: RequestUserLoginDto): Promise<any> {
  //   const user = await this.userServiceClient
  //     .send('user.login', dto)
  //     .toPromise();

  //   const token = this.authService.generateToken({
  //     userId: user.userId,
  //     email: user.email,
  //   });

  //   return CommonResponse.createResponse({
  //     data: {
  //       token,
  //       email: user.email,
  //       userId: user.id,
  //     },
  //     message: '로그인 성공',
  //     statusCode: 200,
  //   });
  // }

  // @ApiOperation({ summary: '구글로그인' })
  // @ApiBody({ type: RequestUserLoginDto })
  // @Post('/googleLogin')
  // public async googleLogin(
  //   @Body() dto: RequestSendVerificationCodeDto,
  // ): Promise<any> {
  //   const user = await this.userServiceClient
  //     .send('user.google.login', dto)
  //     .toPromise();

  //   const token = this.authService.generateToken({
  //     userId: user.userId,
  //     email: user.email,
  //   });

  //   return CommonResponse.createResponse({
  //     data: {
  //       token,
  //       email: user.email,
  //       userId: user.id,
  //     },
  //     message: '구글 로그인 성공',
  //     statusCode: 200,
  //   });
  // }

  // @ApiOperation({ summary: '비밀번호 변경' })
  // @ApiBody({ type: RequestVerifyCodeDto })
  // @Patch('/')
  // public async updatePassword(
  //   @Body() dto: RequestUserPasswordDto,
  // ): Promise<any> {
  //   const user = await this.userServiceClient
  //     .send('user.update.password', dto)
  //     .toPromise();

  //   return CommonResponse.createResponse({
  //     data: {
  //       email: user.email,
  //     },
  //     message: ' 비밀번호 변경 성공',
  //     statusCode: 200,
  //   });
  // }

  // @ApiOperation({ summary: '이메일 인증번호 발송' })
  // @ApiBody({ type: RequestSendVerificationCodeDto })
  // @Post('/send/verificationCode')
  // public async sendVerificationCode(
  //   @Body() dto: RequestSendVerificationCodeDto,
  // ): Promise<any> {
  //   const verification = await this.userServiceClient
  //     .send('user.send.verification.code', dto)
  //     .toPromise();

  //   return CommonResponse.createResponse({
  //     data: {
  //       email: verification.email,
  //     },
  //     message: '인증번호 발송 완료',
  //     statusCode: 200,
  //   });
  // }

  // @ApiOperation({ summary: '이메일 인증번호 검증' })
  // @ApiBody({ type: RequestVerifyCodeDto })
  // @Post('/verifyCode')
  // public async verifyCode(
  //   @Body() dto: RequestSendVerificationCodeDto,
  // ): Promise<any> {
  //   const verification = await this.userServiceClient
  //     .send('user.verify.code', dto)
  //     .toPromise();

  //   return CommonResponse.createResponse({
  //     data: {
  //       email: verification.email,
  //       code: verification.code,
  //     },
  //     message: '인증번호 확인 성공',
  //     statusCode: 200,
  //   });
  // }
}
