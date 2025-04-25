// ** Nest Imports
import { Controller } from "@nestjs/common";

// ** Module Imports
import TagService from "../service/tag.service";

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path : '/tag', version: '1'})
export default class TagController {
    constructor(private readonly tagService: TagService){}
}