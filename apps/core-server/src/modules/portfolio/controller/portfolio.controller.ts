// ** Nest Imports
import { Controller } from "@nestjs/common";

// ** Module Imports
import PortfolioService from "../service/portfolio.service";

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path : '/portfolio', version: '1'})
export default class PortfolioController {
    constructor(private readonly portfolioService: PortfolioService){}
}