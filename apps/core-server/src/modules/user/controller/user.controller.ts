// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

// ** Module Imports
import UserService from '../service/user.service';

// ** Swagger Imports
import { ApiResponse, ApiTags } from '@nestjs/swagger';

// ** Utils Imports

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';
import { RequestUserSaveDto } from 'common-nestjs';
import { RequestUserLoginDto } from 'common-nestjs';
import User from '../domain/user.entity';

@ApiTags('User')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/user', version: '1' })
export default class UserController {
  constructor(private readonly userService: UserService) {}

  @MessagePattern('user.login')
  public async login(data: RequestUserLoginDto): Promise<User> {
    return await this.userService.login(data);
  }

  @MessagePattern('user.save')
  public async save(data: RequestUserSaveDto): Promise<User> {
    return await this.userService.save(data);
  }
}
