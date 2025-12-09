// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';
import { Equal } from 'typeorm';

// ** Custom Module Imports
import PortfolioImageRepository from '../repository/portfolio-image.repository';
import PortfolioPositionRepository from '../repository/portfolio-position.repository';
import PortfolioStackRepository from '../repository/portfolio-stack.repository';
import PortfolioUrlRepository from '../repository/portfolio-url.repository';
import PortfolioRepository from '../repository/portfolio.repository';
import Portfolio from '../domain/portfolio.entity';
import User from '../../user/domain/user.entity';
import { InternalServerErrorException, NotFoundException } from 'common-nestjs';

// ** Utils Imports

// ** Dto Imports

import { Transactional } from 'typeorm-transactional';

@Injectable()
export default class PortfolioHelperService {
  constructor(
    private readonly portfolioImageRepository: PortfolioImageRepository,
    private readonly portfolioPositionRepository: PortfolioPositionRepository,
    private readonly portfolioStackRepository: PortfolioStackRepository,
    private readonly portfolioUrlRepository: PortfolioUrlRepository,
    private readonly portfolioRepository: PortfolioRepository,
  ) {}

  private logger = new Logger(PortfolioHelperService.name);

  /**
   * 포트폴리오 개수 조회
   * @description: 유저 포트폴리오 개수를 조회합니다.
   */
  public async countByUserId(userId: number): Promise<number> {
    try {
      return await this.portfolioRepository.count({
        where: { userId: Equal(userId), isDeleted: false },
      });
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '포트폴리오 개수 조회 중 문제가 발생했습니다',
      );
    }
  }

  /**
   * 포트폴리오 soft 삭제
   * @description: 유저 포트폴리오 정보를 soft 삭제합니다
   */
  @Transactional()
  public async softDelete(user: User, portfolioId: number): Promise<any> {
    try {
      const exist = await this.portfolioRepository.findOne({
        where: { userId: Equal(user.userId), portfolioId, deletedDate: null },
      });

      if (!exist)
        throw new NotFoundException('해당 포트폴리오가 존재하지 않습니다.');

      await this.softDeleteAttribute(exist.portfolioId);

      const displayOrder = exist.displayOrder;
      await this.portfolioRepository
        .createQueryBuilder()
        .update(Portfolio)
        .set({ displayOrder: () => 'displayOrder - 1' })
        .where('userId = :userId', { userId: user.userId })
        .andWhere('displayOrder > :displayOrder', { displayOrder })
        .execute();

      // 포트폴리오 삭제.
      return await this.portfolioRepository.softDeleteWithUpdate(portfolioId);
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `포트폴리오 삭제 중 문제가 발생했습니다`,
      );
    }
  }
  /**
   * 포트폴리오 전체 soft 삭제
   * @description: 유저 포트폴리오 전체 정보를 soft 삭제합니다
   */
  @Transactional()
  public async softDeleteAll(userId: number): Promise<any> {
    try {
      const portfolios = await this.portfolioRepository.find({
        where: { userId: Equal(userId), isDeleted: false },
        select: ['portfolioId'],
      });
      const portfolioIds = portfolios.map((p) => p.portfolioId);
      // 포트폴리오 삭제
      await this.softDeleteAttribute(portfolioIds);
      await this.portfolioRepository.softDeleteWithUpdate(portfolioIds);
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `포트폴리오 삭제 중 문제가 발생했습니다`,
      );
    }
  }

  @Transactional()
  private async softDeleteAttribute(
    portfolioIds: number[] | number,
  ): Promise<void> {
    try {
      await this.portfolioImageRepository.softDeleteWithUpdate(portfolioIds);
      await this.portfolioPositionRepository.softDeleteWithUpdate(portfolioIds);
      await this.portfolioStackRepository.softDeleteWithUpdate(portfolioIds);
      await this.portfolioUrlRepository.softDeleteWithUpdate(portfolioIds);
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `포트폴리오 세부 내용 삭제 중 문제가 발생했습니다`,
      );
    }
  }
}
