// ** Nest Imports
import { Controller } from "@nestjs/common";

// ** Module Imports
import InteractionService from "../service/interaction.service";

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path : '/interaction', version: '1'})
export default class InteractionController {
    constructor(private readonly interactionService: InteractionService){}
}