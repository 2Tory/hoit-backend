// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Custom Imports

// ** Module Imports
import PortfolioService from '../service/portfolio.service';
import User from '../../user/domain/user.entity';
import { RequestPortfolioSaveDto } from '../dto/portfolio.save.dto';
import { RequestPortfolioUpdateDto } from '../dto/portfolio.update.dto';
import { RequestPortfolioDisplayOrderUpdateDto } from '../dto/portfolio.display.order.dto';

// ** Swagger Imports

// ** Utils Imports
import { plainToInstance } from 'class-transformer';
import Portfolio from '../domain/portfolio.entity';

// ** Response Imports

@Controller({ path: '/portfolio', version: '1' })
export default class PortfolioController {
  constructor(private readonly portfolioService: PortfolioService) {}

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
  ): Promise<Portfolio> {
    return await this.portfolioService.save(data.user, plainToInstance(RequestPortfolioSaveDto, data.dto));
  }

  /**
   * 포트폴리오 수정
   */
  @MessagePattern('portfolio.update')
  public async update(
    @Payload()
    data: { user: User; dto: RequestPortfolioUpdateDto;},
  ): Promise<Portfolio> {
    return await this.portfolioService.update(data.user, plainToInstance(RequestPortfolioUpdateDto, data.dto))
  }

  /**
   * 포트폴리오 삭제
   */
  @MessagePattern('portfolio.softdelete')
  public async softDelete(
    @Payload()
    data: {
      user: User;
      portfolioId: number;
    },
  ) {
    return await this.portfolioService.softDelete(data.user, data.portfolioId)
  }

  /**
   * 내 포트폴리오 리스트 조회
   */
  @MessagePattern('portfolio.findall')
  public async findAll(user: User): Promise<Portfolio[]> {
    return await this.portfolioService.findAll(user);
  }

  /**
   * 포트폴리오 상세 정보 조회
   */
  @MessagePattern('portfolio.findone')
  public async findOne(
    @Payload()
    data: { user: User; portfolioId: number;
    },
  ): Promise<Portfolio> {
    return await this.portfolioService.findOne(data.user, data.portfolioId);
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
  ): Promise<Portfolio[]> {
    return await this.portfolioService.updateDisplayOrder(data.user, data.dto);
  }
}
