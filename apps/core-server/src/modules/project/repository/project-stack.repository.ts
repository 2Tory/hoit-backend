// ** Typeorm Imports
import { In, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import ProjectStack from '../domain/project-stack.entity';

@CustomRepository(ProjectStack)
export default class ProjectStackRepository extends Repository<ProjectStack> {
  public async softDeleteWithUpdate(projectIds: number[]): Promise<void> {
    await this.update(
      { projectId: In(projectIds), isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }
}
