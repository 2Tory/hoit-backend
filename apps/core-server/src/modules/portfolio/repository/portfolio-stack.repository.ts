// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import PortfolioStack from "../domain/portfolio-stack.entity";

@CustomRepository(PortfolioStack)
export default class PortfolioStackRepository extends Repository<PortfolioStack>{}