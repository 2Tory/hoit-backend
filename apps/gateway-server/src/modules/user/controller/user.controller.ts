// ** Nest Imports
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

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
import {
  UserResponse,
  CommonResponse,
  RequestUserPasswordDto,
  RequestUserUpdateDto,
  RequestUserValidatePasswordDto,
  User,
  UserSpecResponseDto,
} from 'common-nestjs';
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
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/user', version: '1' })
export default class UserController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

<<<<<<< HEAD
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAccessGuard)
=======
>>>>>>> 69836548e95177879694e6f048a7d25ba3a62a1d
  @Get('/jwtpayload')
  public async findOneJwtpayload(@GetUser() user: JwtPayload): Promise<any> {
    return CommonResponse.createResponse({
      data: user,
      message: 'Find Success',
      statusCode: 200,
    });
  }

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: '회원 탈퇴' })
  @ApiResponse(UserResponse.softDeleteUser[200])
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

<<<<<<< HEAD
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: '개인정보 조회' })
  @ApiResponse(UserResponse.findUserInfo[200])
  @ApiResponse(UserResponse.findUserInfo[404])
=======
  @ApiOperation({ summary: '개인정보 조회' })
>>>>>>> 69836548e95177879694e6f048a7d25ba3a62a1d
  @Get('/')
  public async findOne(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('user.find.one', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
<<<<<<< HEAD
      message: '개인정보 조회 성공',
=======
      message: '개인정보 성공',
>>>>>>> 69836548e95177879694e6f048a7d25ba3a62a1d
      statusCode: 200,
    });
  }

<<<<<<< HEAD
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAccessGuard)
=======
>>>>>>> 69836548e95177879694e6f048a7d25ba3a62a1d
  @ApiOperation({ summary: '개인정보 수정' })
  @ApiBody({ type: RequestUserUpdateDto })
  @ApiResponse(UserResponse.updateUserInfo[200])
  @ApiResponse(UserResponse.updateUserInfo[400])
  @Patch('/')
  public async updateUser(
    @GetUser() user: User,
    @Body() dto: RequestUserUpdateDto,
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

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: '유저 스펙 조회' })
  @ApiResponse({ type: UserSpecResponseDto })
  @Get('/spec')
  public async findOneSpec(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('user.spec', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '유저 스펙 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '비밀번호 변경' })
  @ApiBody({ type: RequestUserPasswordDto })
  @ApiResponse(UserResponse.updatePassword[200])
  @ApiResponse(UserResponse.updatePassword[404])
  @Patch('/password')
  public async updatePassword(
    @GetUser() user: User | undefined,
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

  @ApiBearerAuth('access-token')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: '비밀번호 확인' })
  @ApiBody({ type: RequestUserValidatePasswordDto })
  @ApiResponse(UserResponse.validatePassword[200])
  @ApiResponse(UserResponse.validatePassword[400])
  @ApiResponse(UserResponse.validatePassword[404])
  @Post('/password')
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
