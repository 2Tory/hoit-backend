// ** Typeorm Imports
import { Equal, In, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import PortfolioStack from '../domain/portfolio-stack.entity';

@CustomRepository(PortfolioStack)
export default class PortfolioStackRepository extends Repository<PortfolioStack> {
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

  public async softDeleteStackWithUpdate(
    portfolioStackIds: number[] | number,
  ): Promise<void> {
    const whereCondition = Array.isArray(portfolioStackIds)
      ? { portfolioStackId: In(portfolioStackIds), isDeleted: false }
      : { portfolioStackId: Equal(portfolioStackIds), isDeleted: false };

    await this.update(whereCondition, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }
}
