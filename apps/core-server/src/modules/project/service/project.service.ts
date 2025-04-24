// ** Nest Imports
import { Injectable, Logger } from "@nestjs/common";

// ** Custom Module Imports
import ProjectRepository from "../repository/project.repository";

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class ProjectService {
    constructor(private readonly projectRepository: ProjectRepository){}

    private logger = new Logger(ProjectService.name);
}