// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import ProjectStack from "../domain/project-stack.entity";

@CustomRepository(ProjectStack)
export default class ProjectStackRepository extends Repository<ProjectStack>{}