// ** Typeorm Imports
import { Equal, Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import EngineerSupport from "../domain/engineer-support.entity";

@CustomRepository(EngineerSupport)
export default class EngineerSupportRepository extends Repository<EngineerSupport>{

  public async softDeleteWithUpdate(userId: number): Promise<void> {
    await this.update({userId: Equal(userId), isDeleted: false}, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }}