// ** Typeorm Imports
import { Equal, FindOptionsWhere, In, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Portfolio from '../domain/portfolio.entity';

@CustomRepository(Portfolio)
export default class PortfolioRepository extends Repository<Portfolio> {
  public async findOneByPortfolioId(portfolioId: number): Promise<Portfolio> {
    return await this.findOne({
      where: { portfolioId, deletedDate: null },
      relations: [
        'userId',
        'portfolioPositions',
        'portfolioStacks.stack',
        'portfolioImages',
        'portfolioUrls',
      ],
    });
  }

  public async softDeleteWithUpdate(portfolioIds: number[] | number): Promise<void> {
    const whereCondition = Array.isArray(portfolioIds)
      ? { portfolioId: In(portfolioIds), isDeleted: false }
      : { portfolioId: Equal(portfolioIds), isDeleted: false };

    await this.update(whereCondition, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }
}
