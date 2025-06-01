// ** Nest Imports
import {
  Body,
  Controller,
  Get,
  Inject,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Custom Imports
import { RequestSaveProposalDto } from 'common-nestjs';
import { RequestSaveSupportDto } from 'common-nestjs';
import { RequestUpdateProposalDto } from 'common-nestjs';
import { RequestUpdateSupportDto } from 'common-nestjs';
import { User } from 'common-nestjs';
import { GetUser } from 'common-nestjs';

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
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

@ApiTags('Engineer')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@UseGuards(JwtAccessGuard)
@ApiBearerAuth('access-token')
@Controller({ path: '/engineer', version: '1' })
export default class EngineerController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: '매칭 프로젝트 리스트 조회' })
  @ApiQuery({ name: 'careers', required: false, isArray: true, type: String })
  @ApiQuery({ name: 'stacks', required: false, isArray: true, type: String })
  @ApiBody({ type: RequestSaveProposalDto })
  @Get('/')
  public async findAll(
    @GetUser() user: User,
    @Query('careers') career?: string,
    @Query('stacks') stack?: string,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('enginner.find.all', { user, career, stack })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '매칭 프로젝트 리스트 조회',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 참여 제안 요청' })
  @ApiBody({ type: RequestSaveProposalDto })
  @Post('/proposal')
  public async saveProposal(
    @GetUser() user: User,
    @Body() dto: RequestSaveProposalDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('enginner.save.proposal', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 참여 제안 요청 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 참여 제안 상태 변경' })
  @ApiBody({ type: RequestUpdateProposalDto })
  @Patch('/')
  public async updateProposal(
    @GetUser() user: User,
    @Body() dto: RequestUpdateProposalDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('enginner.update.proposal', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 참여 제안 상태 변경 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 참여 지원 요청' })
  @ApiBody({ type: RequestSaveSupportDto })
  @Post('/support')
  public async saveSupport(
    @GetUser() user: User,
    @Body() dto: RequestSaveSupportDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('enginner.save.support', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 참여 지원 요청 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 참여 지원 상태 변경' })
  @ApiBody({ type: RequestUpdateSupportDto })
  @Patch('/support')
  public async updateSupport(
    @GetUser() user: User,
    @Body() dto: RequestUpdateSupportDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('enginner.update.support', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 참여 지원 상태 변경 성공',
      statusCode: 200,
    });
  }
}
