// ** Typeorm Imports
import { In, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Competency from '../domain/competency.entity';

@CustomRepository(Competency)
export default class CompetencyRepository extends Repository<Competency> {
  public async softDeleteWithUpdate(projectIds: number[]): Promise<void> {
    await this.update(
      { projectId: In(projectIds), isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }
}
