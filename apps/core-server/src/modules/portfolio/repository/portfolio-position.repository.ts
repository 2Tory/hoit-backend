// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import PortfolioPosition from "../domain/portfolio-position.entity";

@CustomRepository(PortfolioPosition)
export default class PortfolioPositionRepository extends Repository<PortfolioPosition>{}