// ** Nest Imports
import { Injectable, Logger } from "@nestjs/common";

// ** Custom Module Imports
import PortfolioImageRepository from "../repository/portfolio-image.repository";
import PortfolioPositionRepository from "../repository/portfolio-position.repository";
import PortfolioStackRepository from "../repository/portfolio-stack.repository";
import PortfolioUrlRepository from "../repository/portfolio-url.repository";
import PortfolioRepository from "../repository/portfolio.repository";

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class PortfolioService {
    constructor(
        private readonly portfolioImageRepository: PortfolioImageRepository,
        private readonly portfolioPositionRepository: PortfolioPositionRepository,
        private readonly portfolioStackRepository: PortfolioStackRepository,
        private readonly portfolioUrlRepository: PortfolioUrlRepository,
        private readonly portfolioRepository: PortfolioRepository
    ){}

    private logger = new Logger(PortfolioService.name);
}