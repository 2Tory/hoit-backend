// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import PortfolioPosition from "../domain/portfolio-position.entity";
import Portfolio from "../domain/portfolio.entity";

@CustomRepository(PortfolioPosition)
export default class PortfolioPositionRepository extends Repository<PortfolioPosition>{

  public async findOneByIdAndPosion(portfolioId: Portfolio, position: string): Promise<PortfolioPosition> {
    return await this.findOne({where: {portfolioId, position, deletedDate: null}})
  }
}