// ** Nest Imports
import { Controller } from "@nestjs/common";

// ** Module Imports
import EngineerService from "../service/engineer.service";

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path : '/engineer', version: '1'})
export default class EngineerController {
    constructor(private readonly engineerService: EngineerService){}
}