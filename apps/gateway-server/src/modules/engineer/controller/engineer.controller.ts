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
import {
  EngineerResponse,
  RequestSaveProposalDto,
  RequestUpdateProposalDto,
} from 'common-nestjs';
import { RequestSaveSupportDto } from 'common-nestjs';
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
  @ApiQuery({ name: 'career', required: false, type: String })
  @ApiQuery({ name: 'stack', required: false, type: String })
  @Get('/')
  public async findAll(
    @GetUser() user: User,
    @Query('career') career?: string,
    @Query('stack') stack?: string,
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
  @ApiResponse(EngineerResponse.proposal[200])
  @ApiResponse(EngineerResponse.proposal[404])
  @ApiResponse(EngineerResponse.proposal[500])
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
  @ApiResponse(EngineerResponse.updateProposal[200])
  @ApiResponse(EngineerResponse.updateProposal[400])
  @ApiResponse(EngineerResponse.updateProposal[403])
  @ApiResponse(EngineerResponse.updateProposal[404])
  @ApiResponse(EngineerResponse.updateProposal[500])
  @ApiBody({ type: RequestUpdateProposalDto })
  @Patch('/proposal')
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
  @ApiResponse(EngineerResponse.support[200])
  @ApiResponse(EngineerResponse.support[500])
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
  @ApiResponse(EngineerResponse.updateSupport[200])
  @ApiResponse(EngineerResponse.updateSupport[400])
  @ApiResponse(EngineerResponse.updateSupport[403])
  @ApiResponse(EngineerResponse.updateSupport[404])
  @ApiResponse(EngineerResponse.updateSupport[500])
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
