// ** Typeorm Imports
import { Equal, In, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import PortfolioImage from '../domain/portfolio-image.entity';

@CustomRepository(PortfolioImage)
export default class PortfolioImageRepository extends Repository<PortfolioImage> {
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
