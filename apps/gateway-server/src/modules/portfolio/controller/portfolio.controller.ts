// ** NestJS Imports
import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Swagger Imports
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

// ** Utils Imports
import { GetUser, CommonResponse } from 'common-nestjs';

// ** Guard Imports
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** DTO Imports
import { RequestPortfolioSaveDto } from '../../../../../core-server/src/modules/portfolio/dto/portfolio.save.dto';
import { RequestPortfolioPriorityDto } from '../../../../../core-server/src/modules/portfolio/dto/portfolio.priority.dto';
import { RequestPortfolioUpdateDto } from '../../../../../core-server/src/modules/portfolio/dto/portfolio.update.dto';

// ** Entity Imports
import User from '../../../../../core-server/src/modules/user/domain/user.entity';

// ** Response Imports
import { createServerExceptionResponse, createUnauthorizedResponse } from 'common-nestjs';

@ApiTags('Portfolio')
@ApiBearerAuth('access-token')
@UseGuards(JwtAccessGuard)
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/portfolio', version: '1' })
export default class PortfolioController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: '포트폴리오 저장' })
  @ApiBody({ type: RequestPortfolioSaveDto })
  @Post('/')
  public async save(
    @GetUser() user: User,
    @Body() dto: RequestPortfolioSaveDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('portfolio.save', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '포트폴리오 저장 성공',
      statusCode: 201,
    });
  }

  @ApiOperation({ summary: '포트폴리오 수정' })
  @ApiBody({ type: RequestPortfolioUpdateDto })
  @Patch('/')
  public async update(
    @GetUser() user: User,
    @Body() dto: RequestPortfolioUpdateDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('portfolio.update', { user, dto })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '포트폴리오 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '포트폴리오 삭제' })
  @Delete('/:portfolioId')
  public async softDelete(
    @GetUser() user: User,
    @Param('portfolioId') portfolioId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('portfolio.softdelete', { user, portfolioId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '포트폴리오 soft delete 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '포트폴리오 공개여부 수정' })
  @Patch('/isPortfolio')
  public async updateIsProfile(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('user.update.isprofile', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '포트폴리오 공개여부 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '내 포트폴리오 리스트 조회' })
  @Get('/')
  public async findAll(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('portfolio.findall', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '내 포트폴리오 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '포트폴리오 상세 정보 조회' })
  @Get('/:portfolioId')
  public async findOne(
    // @GetUser() user: User,
    @Param('portfolioId') portfolioId: number,
  ): Promise<any> {
    // testUser
    const user = new User();
    user.userId = 1;

    const data = await this.userServiceClient
      .send('portfolio.findone', { user, portfolioId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '포트폴리오 상세 정보 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '포트폴리오 우선순위 수정' })
  @ApiBody({ type: RequestPortfolioPriorityDto })
  @Patch('/priority')
  public async updatePriority(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('portfolio.update.proiroty', user)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '포트폴리오 우선순위 수정 성공',
      statusCode: 200,
    });
  }
}
