// ** Nest Imports
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  CommonResponse,
  GetUser,
  RequestGoogleLoginDto,
  RequestUserValidatePasswordDto,
  User,
} from 'common-nestjs';

// ** Custom Imports
import AuthService from '../service/auth.service';

// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

// ** Utils Imports
import JwtAccessGuard from '../passport/auth.jwt-access.guard';

// ** Response Imports
import {
  RequestVerifyCodeDto,
  RequestUserPasswordDto,
  LoginResponseDto,
  RequestSendVerificationCodeDto,
  RequestUserSaveDto,
  RequestUserLoginDto,
  createServerExceptionResponse,
  createUnauthorizedResponse,
  AuthResponse,
} from 'common-nestjs';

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
  @ApiResponse(AuthResponse.save[200])
  @ApiResponse(AuthResponse.save[409])
  @ApiResponse(AuthResponse.save[500])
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
  @ApiResponse(AuthResponse.login[200])
  @ApiResponse(AuthResponse.login[404])
  @ApiResponse(AuthResponse.login[401])
  @ApiResponse(AuthResponse.login[500])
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

  @ApiOperation({ summary: '구글 로그인' })
  @ApiBody({ type: RequestGoogleLoginDto })
  @Post('/google/login')
  public async googleLogin(@Body() dto: RequestGoogleLoginDto): Promise<any> {
    const user = await this.userServiceClient
      .send('user.google.login', dto)
      .toPromise();

    if (!user) {
      return CommonResponse.createResponse({
        data: {
          googleKey: dto.googleKey,
          email: dto.email,
        },
        message: '회원가입 필요',
        statusCode: 200,
      });
    }

    const account = user.userId;

    const token = this.authService.generateToken({
      userId: account.userId,
      email: account.email,
    });

    return CommonResponse.createResponse({
      data: {
        token,
        email: account.email,
        userId: account.userId,
      },
      message: '구글 로그인 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '이메일 인증번호 발송' })
  @ApiBody({ type: RequestSendVerificationCodeDto })
  @ApiResponse(AuthResponse.sendVerificationCode[200])
  @ApiResponse(AuthResponse.sendVerificationCode[400])
  @ApiResponse(AuthResponse.sendVerificationCode[500])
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
  @ApiResponse(AuthResponse.verifyCode[200])
  @ApiResponse(AuthResponse.verifyCode[400])
  @ApiResponse(AuthResponse.verifyCode[401])
  @ApiResponse(AuthResponse.verifyCode[500])
  @Post('/verifyCode')
  public async verifyCode(@Body() dto: RequestVerifyCodeDto): Promise<any> {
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
  @ApiBody({ type: RequestUserPasswordDto })
  @ApiResponse(AuthResponse.updatePassword[200])
  @ApiResponse(AuthResponse.updatePassword[404])
  @ApiResponse(AuthResponse.updatePassword[500])
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAccessGuard)
  @Patch('/')
  public async updatePassword(
    @GetUser() user: User,
    @Body() dto: RequestUserPasswordDto,
  ): Promise<any> {
    const response = await this.userServiceClient
      .send('user.update.password', {
        user,
        dto,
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

  @ApiOperation({ summary: '비밀번호 확인' })
  @ApiBody({ type: RequestUserValidatePasswordDto })
  @Post('/user/password')
  public async validatePassword(
    @GetUser() user: User,
    @Body() dto: RequestUserValidatePasswordDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('user.validate.password', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '비밀번호 확인 성공',
      statusCode: 200,
    });
  }
}
