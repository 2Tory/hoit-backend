// ** Nest Imports
import { Controller } from "@nestjs/common";

// ** Module Imports
import ProjectService from "../service/project.service";

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path : '/project', version: '1'})
export default class ProjectController {
    constructor(private readonly projectService: ProjectService){}
}