// ** Nest Imports
import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Custom Imports
import { RequestProjectSaveDto } from 'common-nestjs';
import { RequestProjectUpdateDto } from 'common-nestjs';
import { User } from 'common-nestjs';
import { GetUser } from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

// ** Utils Imports
import { CommonResponse } from 'common-nestjs';

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';

@ApiTags('Stack')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@UseGuards(JwtAccessGuard)
@ApiBearerAuth('access-token')
@Controller({ path: '/stack', version: '1' })
export default class StackController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: '기술 스택 조회' })
  @ApiQuery({ name: 'keyword', required: false, description: '검색 키워드' })
  @Get('/')
  public async findAllStack(
    @GetUser() user: User,
    @Param('keyword') keyword?: string,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('stack.find.all', { user, keyword })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '기술 스택 조회 성공',
      statusCode: 200,
    });
  }
}
