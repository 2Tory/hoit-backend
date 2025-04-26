// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Custom Imports
import { User } from 'common-nestjs';
import { RequestPortfolioSaveDto } from 'common-nestjs';
import { RequestPortfolioUpdateDto } from 'common-nestjs';
import { RequestPortfolioPriorityDto } from 'common-nestjs';

// ** Module Imports
import PortfolioService from '../service/portfolio.service';

// ** Swagger Imports

// ** Utils Imports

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
      files?: {
        buffer: Buffer;
        originalname: string;
        mimetype: string;
      }[];
    },
  ) {}

  /**
   * 포트폴리오 수정
   */
  @MessagePattern('portfolio.update')
  public async update(
    @Payload()
    data: {
      user: User;
      dto: RequestPortfolioUpdateDto;
      files?: {
        buffer: Buffer;
        originalname: string;
        mimetype: string;
      }[];
    },
  ) {}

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
  ) {}

  /**
   * 내 포트폴리오 리스트 조회
   */
  @MessagePattern('portfolio.findall')
  public async findAll(user: User) {}

  /**
   * 포트폴리오 상세 정보 조회
   */
  @MessagePattern('portfolio.findone')
  public async findOne(
    @Payload()
    data: {
      user: User;
      portfolioId: number;
    },
  ) {}

  /**
   * 포트폴리오 우선순위 수정
   */
  @MessagePattern('portfolio.update.priority')
  public async updatePriority(
    @Payload()
    data: {
      user: User;
      dto: RequestPortfolioPriorityDto;
    },
  ) {}
}
