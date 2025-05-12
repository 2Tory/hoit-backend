// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import ProjectMember from "../domain/project-member.entity";

@CustomRepository(ProjectMember)
export default class ProjectMemberRepository extends Repository<ProjectMember>{}