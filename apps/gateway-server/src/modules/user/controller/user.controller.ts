// ** Nest Imports
import { Controller, Get } from '@nestjs/common';

// ** Module Imports
import UserService from '../service/user.service';

// ** Swagger Imports
import { ApiResponse, ApiTags } from '@nestjs/swagger';

// ** Utils Imports
import { CommonResponse } from '@hoit/common/dto/common/api.response';

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from '@hoit/common/response/common';

@ApiTags('User')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/user', version: '1' })
export default class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('/login')
  public async login(): Promise<any> {
    const response = await this.userService.login();

    return CommonResponse.createResponse({
      data: response,
      message: 'Login Success',
      statusCode: 200,
    });
  }
}
