// ** Typeorm Imports
import { In, Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import ProjectTag from "../domain/project-tag.entity";

@CustomRepository(ProjectTag)
export default class ProjectTagRepository extends Repository<ProjectTag>{
  public async softDeleteWithUpdate(projectIds: number[]): Promise<void> {
      await this.update(
        { projectId: In(projectIds), isDeleted: false },
        { isDeleted: true, deletedDate: new Date() },
      );
    }
}