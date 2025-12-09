// ** Typeorm Imports
import { In, Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Part from "../domain/part.entity";

@CustomRepository(Part)
export default class ProjectPartRepository extends Repository<Part>{
  public async softDeleteWithUpdate(projectIds: number[]): Promise<void> {
      await this.update(
        { projectId: In(projectIds), isDeleted: false },
        { isDeleted: true, deletedDate: new Date() },
      );
    }
}