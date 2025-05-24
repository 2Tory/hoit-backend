// ** Typeorm Imports
import { FindOptionsWhere, Repository } from "typeorm";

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
}
