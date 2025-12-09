// ** Typeorm Imports
import { Equal, In, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import PortfolioPosition from '../domain/portfolio-position.entity';
import Portfolio from '../domain/portfolio.entity';

@CustomRepository(PortfolioPosition)
export default class PortfolioPositionRepository extends Repository<PortfolioPosition> {
  public async findOneByIdAndPosion(
    portfolioId: Portfolio,
    position: string,
  ): Promise<PortfolioPosition> {
    return await this.findOne({
      where: { portfolioId, position, deletedDate: null },
    });
  }

  public async softDeleteWithUpdate(
    portfolioIds: number[] | number,
  ): Promise<void> {
    const whereCondition = Array.isArray(portfolioIds)
      ? { portfolioId: In(portfolioIds), isDeleted: false }
      : { portfolioId: Equal(portfolioIds), isDeleted: false };

    await this.update(whereCondition, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }

  public async softDeletePositionWithUpdate(
    portfolioPositionIds: number[] | number,
  ): Promise<void> {
    const whereCondition = Array.isArray(portfolioPositionIds)
      ? { portfolioPositionId: In(portfolioPositionIds), isDeleted: false }
      : { portfolioPositionId: Equal(portfolioPositionIds), isDeleted: false };

    await this.update(whereCondition, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }
}
