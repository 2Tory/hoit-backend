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
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Custom Imports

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
  GetUser,
  CommonResponse,
  RequestIsPortfolioDto,
  PortfolioResponseDto,
  PortfolioListResponseDto,
  User,
  PortfolioResponse,
} from 'common-nestjs';

// ** Guard Imports
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

// ** DTO Imports
import {
  RequestPortfolioSaveDto,
  RequestPortfolioUpdateDto,
  RequestPortfolioDisplayOrderUpdateDto,
} from 'common-nestjs';

// ** Entity Imports

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';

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
  @ApiResponse(PortfolioResponse.savePortfolio[201])
  @Post('/')
  public async save(
    @GetUser() user: User,
    @Body() dto: RequestPortfolioSaveDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('portfolio.save', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<PortfolioResponseDto>({
      data,
      message: '포트폴리오 저장 성공',
      statusCode: 201,
    });
  }

  @ApiOperation({ summary: '포트폴리오 수정' })
  @ApiBody({ type: RequestPortfolioUpdateDto })
  @ApiResponse(PortfolioResponse.updatePortfolio[200])
  @ApiResponse(PortfolioResponse.updatePortfolio[400])
  @ApiResponse(PortfolioResponse.updatePortfolio[404])
  @Patch('/')
  public async update(
    @GetUser() user: User,
    @Body() dto: RequestPortfolioUpdateDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('portfolio.update', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<PortfolioResponseDto>({
      data,
      message: '포트폴리오 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '포트폴리오 삭제' })
  @ApiResponse(PortfolioResponse.softDeletePortfolio[200])
  @ApiResponse(PortfolioResponse.softDeletePortfolio[404])
  @Delete('/:portfolioId')
  public async softDelete(
    @GetUser() user: User,
    @Param('portfolioId') portfolioId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('portfolio.soft.delete', { user, portfolioId })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '포트폴리오 soft delete 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '포트폴리오 공개여부 수정' })
  @ApiBody({ type: RequestIsPortfolioDto })
  @ApiResponse(PortfolioResponse.updateIsPortfolio[200])
  @Patch('/isPortfolio')
  public async updateIsProfile(
    @GetUser() user: User,
    @Body() dto: RequestIsPortfolioDto,
  ): Promise<any> {
    await this.userServiceClient
      .send('user.update.is.portfolio', { user, dto })
      .toPromise();

    return CommonResponse.createResponseMessage({
      message: '포트폴리오 공개여부 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '내 포트폴리오 리스트 조회' })
  @ApiResponse(PortfolioResponse.findMyPortfolioList[200])
  @Get('/me')
  public async findAll(@GetUser() user: User): Promise<any> {
    const data = await this.userServiceClient
      .send('portfolio.find.all.me', user)
      .toPromise();

    return CommonResponse.createResponse<PortfolioListResponseDto>({
      data,
      message: '내 포트폴리오 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '유저 포트폴리오 리스트 조회' })
  @ApiResponse({ type: PortfolioListResponseDto })
  @Get('/list/:targetUserId')
  public async findListByUser(
    @GetUser() user: User,
    @Param('targetUserId') targetUserId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('portfolio.find.list.user', { user, targetUserId })
      .toPromise();

    return CommonResponse.createResponse<PortfolioListResponseDto>({
      data,
      message: '유저 포트폴리오 리스트 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '포트폴리오 상세 정보 조회' })
  @ApiResponse({ type: PortfolioResponseDto })
  @ApiResponse(PortfolioResponse.findPortfolioDetail[200])
  @ApiResponse(PortfolioResponse.findPortfolioDetail[403])
  @ApiResponse(PortfolioResponse.findPortfolioDetail[404])
  @Get('/me/:portfolioId')
  public async findOne(
    @GetUser() user: User,
    @Param('portfolioId') portfolioId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('portfolio.find.one', { user, portfolioId })
      .toPromise();

    return CommonResponse.createResponse<PortfolioResponseDto>({
      data,
      message: '포트폴리오 상세 정보 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '포트폴리오 우선순위 수정' })
  @ApiBody({ type: RequestPortfolioDisplayOrderUpdateDto })
  @ApiResponse(PortfolioResponse.updatePortfolioDisplayOrder[200])
  @ApiResponse(PortfolioResponse.updatePortfolioDisplayOrder[400])
  @Patch('/displayOrder')
  public async updateDisplayOrder(
    @GetUser() user: User,
    @Body() dto: RequestPortfolioDisplayOrderUpdateDto,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('portfolio.update.display.order', { user, dto })
      .toPromise();

    return CommonResponse.createResponse<PortfolioListResponseDto>({
      data,
      message: '포트폴리오 우선순위 수정 성공',
      statusCode: 200,
    });
  }
}
