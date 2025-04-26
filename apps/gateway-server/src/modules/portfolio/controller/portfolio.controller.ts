// ** Nest Imports
import { Body, Controller, Delete, Get, Inject, Param, Patch, UploadedFiles, UseInterceptors } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { plainToInstance } from 'class-transformer';
import { FilesInterceptor } from '@nestjs/platform-express';


// ** Custom Imports
import { RequestPortfolioSaveDto } from 'common-nestjs';
import { RequestPortfolioUpdateDto } from 'common-nestjs';
import { RequestPortfolioPriorityDto } from 'common-nestjs';
import { User } from 'common-nestjs';
import { GetUser } from 'common-nestjs';

// ** Swagger Imports
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags, } from '@nestjs/swagger';

// ** Utils Imports
import { CommonResponse } from 'common-nestjs';

// ** Response Imports
import {createServerExceptionResponse, createUnauthorizedResponse,} from 'common-nestjs';

@ApiTags('Portfolio')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/portfolio', version: '1' })
export default class PortfolioController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: '포트폴리오 저장' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('portfolioImages', 10))
  @ApiBody({ type: RequestPortfolioSaveDto })
  @Patch('/')
  public async save(
    @GetUser() user: User,
    @Body() dtoRaw: string,
    @UploadedFiles() files?: Express.Multer.File[],
  ): Promise<any> {
    const dto = plainToInstance(RequestPortfolioSaveDto, JSON.parse(dtoRaw));

    const payload: any = { user, dto };
    if (files && files.length > 0) {
      payload.files = files.map((file) => ({
        buffer: file.buffer,
        originalname: file.originalname,
        mimetype: file.mimetype,
      }));
    }

    const data = await this.userServiceClient
      .send('portfolio.save', payload)
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '포트폴리오 저장 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '포트폴리오 수정' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('portfolioImages', 10))
  @ApiBody({ type: RequestPortfolioUpdateDto })
  @Patch('/')
  public async update(
    @GetUser() user: User,
    @Body() dtoRaw: string,
    @UploadedFiles() files?: Express.Multer.File[],
  ): Promise<any> {
    const dto = plainToInstance(RequestPortfolioUpdateDto, JSON.parse(dtoRaw));

    const payload: any = { user, dto };
    if (files && files.length > 0) {
      payload.files = files.map((file) => ({
        buffer: file.buffer,
        originalname: file.originalname,
        mimetype: file.mimetype,
      }));
    }

    const data = await this.userServiceClient
      .send('portfolio.update', payload)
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
    @GetUser() user: User,
    @Param('portfolioId') portfolioId: number,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.findone', { user, portfolioId })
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
