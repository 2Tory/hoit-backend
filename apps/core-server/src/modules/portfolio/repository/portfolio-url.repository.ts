// ** Typeorm Imports
import { Equal, In, Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import PortfolioUrl from "../domain/portfolio-url.entity";

@CustomRepository(PortfolioUrl)
export default class PortfolioUrlRepository extends Repository<PortfolioUrl>{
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