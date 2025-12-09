// ** Typeorm Imports
import { Equal, Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import EngineerSupport from "../domain/engineer-support.entity";

@CustomRepository(EngineerSupport)
export default class EngineerSupportRepository extends Repository<EngineerSupport>{

  public async findOneByUserAndProject(userId: number, projectId: number): Promise<EngineerSupport>{
    return await this.findOne({
      where: {isDeleted: false, userId: Equal(userId), projectId: Equal(projectId), }
    })
  }

  public async softDeleteWithUpdate(userId: number): Promise<void> {
    await this.update({userId: Equal(userId), isDeleted: false}, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }}