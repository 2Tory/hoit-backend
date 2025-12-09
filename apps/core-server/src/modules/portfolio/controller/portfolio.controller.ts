// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Custom Imports

// ** Module Imports
import PortfolioService from '../service/portfolio.service';
import User from '../../user/domain/user.entity';
import {
  PortfolioDto,
  PortfolioListDto,
  RequestPortfolioSaveDto,
} from 'common-nestjs';
import { RequestPortfolioUpdateDto } from 'common-nestjs';
import { RequestPortfolioDisplayOrderUpdateDto } from 'common-nestjs';
import PortfolioResponseMapper from '../mapper/portfolio.response.mapper';

// ** Swagger Imports

// ** Utils Imports
import PortfolioCommandService from '../service/portfolio.helper.service';

// ** Response Imports

@Controller({ path: '/portfolio', version: '1' })
export default class PortfolioController {
  constructor(
    private readonly portfolioService: PortfolioService,
    private readonly portfolioCommandService: PortfolioCommandService,
  ) {}

  private responseMapper = new PortfolioResponseMapper();

  /**
   * 포트폴리오 저장
   */
  @MessagePattern('portfolio.save')
  public async save(
    @Payload()
    data: {
      user: User;
      dto: RequestPortfolioSaveDto;
    },
  ): Promise<PortfolioDto> {
    const portfolio = await this.portfolioService.save(data.user, data.dto);
    return this.responseMapper.toPortfolioDto(portfolio);
  }

  /**
   * 포트폴리오 수정
   */
  @MessagePattern('portfolio.update')
  public async update(
    @Payload()
    data: {
      user: User;
      dto: RequestPortfolioUpdateDto;
    },
  ): Promise<PortfolioDto> {
    const portfolio = await this.portfolioService.update(data.user, data.dto);
    return this.responseMapper.toPortfolioDto(portfolio);
  }

  /**
   * 포트폴리오 삭제
   */
  @MessagePattern('portfolio.soft.delete')
  public async softDelete(
    @Payload()
    data: {
      user: User;
      portfolioId: number;
    },
  ) {
    return await this.portfolioCommandService.softDelete(
      data.user,
      data.portfolioId,
    );
  }

  /**
   * 내 포트폴리오 리스트 조회
   */
  @MessagePattern('portfolio.find.all.me')
  public async findAllMe(user: User): Promise<PortfolioListDto> {
    return await this.portfolioService.findAllMe(user);
  }

  /**
   * 유저 포트폴리오 리스트 조회
   */
  @MessagePattern('portfolio.find.list.user')
  public async findListByUser(
    @Payload()
    data: {
      user: User;
      targetUserId: number;
    },
  ): Promise<PortfolioListDto> {
    return await this.portfolioService.findListByUser(
      data.user,
      data.targetUserId,
    );
  }

  /**
   * 포트폴리오 상세 정보 조회
   */
  @MessagePattern('portfolio.find.one')
  public async findOne(
    @Payload()
    data: {
      user: User;
      portfolioId: number;
    },
  ): Promise<PortfolioDto> {
    const portfolio = await this.portfolioService.findOne(
      data.user,
      data.portfolioId,
    );
    return this.responseMapper.toPortfolioDto(portfolio);
  }

  /**
   * 포트폴리오 우선순위 수정
   */
  @MessagePattern('portfolio.update.display.order')
  public async updatePriority(
    @Payload()
    data: {
      user: User;
      dto: RequestPortfolioDisplayOrderUpdateDto;
    },
  ): Promise<PortfolioListDto> {
    return await this.portfolioService.updateDisplayOrder(data.user, data.dto);
  }
}
