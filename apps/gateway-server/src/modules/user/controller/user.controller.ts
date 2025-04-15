// ** Nest Imports
import { Controller, Get, UseGuards } from '@nestjs/common';

// ** Module Imports
import UserService from '../service/user.service';

// ** Swagger Imports
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';

// ** Utils Imports
import { CommonResponse } from 'common-nestjs';
import { GetUser } from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';

// ** Dto Imports
import { JwtPayload } from 'common-nestjs';

@ApiTags('User')
@ApiBearerAuth('access-token')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@UseGuards(JwtAccessGuard)
@Controller({ path: '/user', version: '1' })
export default class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('/')
  public async findOne(@GetUser() user: JwtPayload): Promise<any> {
    return CommonResponse.createResponse({
      data: user,
      message: 'Find Success',
      statusCode: 200,
    });
  }
}
