// ** Nest Imports
import { Body, Controller, Delete, Get, Inject, Patch, UseGuards } from '@nestjs/common';

// ** Module Imports
import UserService from '../service/user.service';

// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

// ** Utils Imports
import { CommonResponse, RequestUserUpdateDto, RequestUserValidatePasswordDto, User } from 'common-nestjs';
import { GetUser } from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';

// ** Dto Imports
import { JwtPayload } from 'common-nestjs';
import { ClientProxy } from '@nestjs/microservices';

@ApiTags('User')
@ApiBearerAuth('access-token')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@UseGuards(JwtAccessGuard)
@Controller({ path: '/user', version: '1' })
export default class UserController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,

    private readonly userService: UserService,
  ) {}

  @Get('/jwtpayload')
  public async findOneJwtpayload(@GetUser() user: JwtPayload): Promise<any> {
    return CommonResponse.createResponse({
      data: user,
      message: 'Find Success',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '회원 탈퇴' })
  @Delete('/')
  public async softDelete(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('user.soft.delete', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '회원 탈퇴 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '개인정보 조회' })
  @Get('/')
  public async findOne(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('user.find.one', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '개인정보 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '개인정보 수정' })
  @ApiBody({ type: RequestUserUpdateDto })
  @Patch('/user')
  public async updateUser(
    @GetUser() user: User,
    @Body() dto: RequestUserValidatePasswordDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('user.update', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '개인정보 수정 성공',
      statusCode: 200,
    });
  }
}
