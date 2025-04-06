// ** Nest Imports
import { Controller, Get, UseGuards } from '@nestjs/common';

// ** Module Imports
import UserService from '../service/user.service';

// ** Swagger Imports
import { ApiBearerAuth, ApiResponse, ApiTags } from '@nestjs/swagger';

// ** Utils Imports
import { CommonResponse } from '@hoit/common/dto/common/api.response';
import { GetUser } from '@hoit/common/decorators/user/user.decorators';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from '@hoit/common/response/common';

// ** Dto Imports
// import { JwtPayload } from '@hoit/common/types/index';

@ApiTags('User')
@ApiBearerAuth('access-token')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@UseGuards(JwtAccessGuard)
@Controller({ path: '/user', version: '1' })
export default class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('/')
  public async findOne(@GetUser() user: any): Promise<any> {
    return CommonResponse.createResponse({
      data: user,
      message: 'Find Success',
      statusCode: 200,
    });
  }
}
