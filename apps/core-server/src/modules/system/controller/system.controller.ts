// ** Nest Imports
import { Controller } from "@nestjs/common";

// ** Module Imports
import SystemService from "../service/system.service";

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path : '/system', version: '1'})
export default class SystemController {
    constructor(private readonly systemService: SystemService){}
}