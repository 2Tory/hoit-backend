// ** Nest Imports
import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

// ** Custom Imports
// ** Utils Imports
// ** Response Imports
import {
  CommonResponse,
  createServerExceptionResponse,
  createUnauthorizedResponse,
  GetUser,
  User,
} from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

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
    @Query('keyword') keyword: string,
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
