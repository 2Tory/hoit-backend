// ** Nest Imports
import { Controller, Post, Body, UseGuards, Get, Ip } from '@nestjs/common';

// ** Module Imports
import AuthService from '../service/auth.service';
import UserService from '../../user/service/user.service';

// ** Swagger Imports
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';

// ** Utils Imports
import JwtRefreshGuard from '../passport/auth.jwt-refresh.guard';
import { GetUser } from '../../../global/decorators/user/user.decorators';

// ** enum, dto, entity, types Imports
import { AuthResponse } from '../../../global/response/auth.response';
import RequestUserReissueDto from '../dto/user.reissue.dto';
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from '../../../global/response/common';
import User from '../../user/domain/user.entity';
import { CommonResponse } from 'hoit-common';
import RequestUserSaveDto from '../dto/user.save.dto';
import RequestUserLoginDto from '../dto/user.login.dto';

@ApiTags('Auth')
@ApiResponse(createServerExceptionResponse())
@Controller({ path: '/auth', version: '1' })
export default class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
  ) {}

  @ApiOperation({ summary: '유저 로그인' })
  @ApiBody({ type: RequestUserLoginDto })
  @ApiResponse(AuthResponse.login[200])
  @ApiResponse(AuthResponse.login[400])
  @ApiResponse(AuthResponse.login[404])
  @Post('/')
  public async login(@Body() dto: RequestUserLoginDto) {
    const user = await this.userService.login(dto);
    const token = this.authService.generateToken(user);

    return CommonResponse.createResponse({
      data: {
        token,
        user,
      },
      statusCode: 200,
      message: '로그인 성공 했습니다.',
    });
  }

  @ApiOperation({ summary: '회원가입' })
  @ApiBody({ type: RequestUserSaveDto })
  @ApiResponse(AuthResponse.signUp[200])
  @ApiResponse(AuthResponse.signUp[400])
  @Post('/sign-up')
  public async signUp(@Body() dto: RequestUserSaveDto) {
    await this.userService.save(dto);

    return CommonResponse.createResponseMessage({
      statusCode: 200,
      message: '회원가입 성공 했습니다.',
    });
  }

  @ApiOperation({ summary: '유저 토큰 재발급' })
  @ApiBody({ type: RequestUserReissueDto })
  @UseGuards(JwtRefreshGuard)
  @ApiResponse(AuthResponse.reissueToken[200])
  @ApiResponse(createUnauthorizedResponse())
  @Post('/reissue')
  public async reissueToken(@GetUser() user: User) {
    const accessToken = this.authService.reissueToken(user);
    return CommonResponse.createResponse({
      statusCode: 200,
      message: '토큰을 재발급합니다.',
      data: { accessToken },
    });
  }
}
