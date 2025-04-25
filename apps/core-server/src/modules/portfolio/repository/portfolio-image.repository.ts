// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import PortfolioImage from "../domain/portfolio-image.entity";

@CustomRepository(PortfolioImage)
export default class PortfolioImageRepository extends Repository<PortfolioImage>{}