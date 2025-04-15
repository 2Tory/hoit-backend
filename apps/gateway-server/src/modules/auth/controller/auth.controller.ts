// ** Nest Imports
import { Body, Controller, Get, Inject, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Custom Imports
import AuthService from '../service/auth.service';

// ** Swagger Imports
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

// ** Utils Imports
import { CommonResponse } from 'common-nestjs';

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';
import { RequestUserLoginDto } from 'common-nestjs';
import { RequestUserSaveDto } from 'common-nestjs';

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
      message: 'Save Success',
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

    const token = await this.authService.generateToken({
      userId: user.id,
      email: user.email,
    });

    return CommonResponse.createResponse({
      data: {
        token,
        email: user.email,
        userId: user.id,
      },
      message: 'Login Success',
      statusCode: 200,
    });
  }
}
