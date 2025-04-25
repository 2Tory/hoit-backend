// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import PortfolioUrl from "../domain/portfolio-url.entity";

@CustomRepository(PortfolioUrl)
export default class PortfolioUrlRepository extends Repository<PortfolioUrl>{}