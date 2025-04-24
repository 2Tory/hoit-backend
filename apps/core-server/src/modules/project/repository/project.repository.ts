// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Project from "../domain/project.entity";

@CustomRepository(Project)
export default class ProjectRepository extends Repository<Project>{}