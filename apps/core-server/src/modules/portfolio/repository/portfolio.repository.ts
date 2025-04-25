// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Portfolio from "../domain/portfolio.entity";

@CustomRepository(Portfolio)
export default class PortfolioRepository extends Repository<Portfolio>{}