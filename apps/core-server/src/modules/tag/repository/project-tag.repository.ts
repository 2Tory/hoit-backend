// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import ProjectTag from "../domain/project-tag.entity";

@CustomRepository(ProjectTag)
export default class ProjectTagRepository extends Repository<ProjectTag>{}