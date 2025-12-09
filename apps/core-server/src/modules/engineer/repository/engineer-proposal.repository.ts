// ** Typeorm Imports
import { Equal, Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import EngineerProposal from "../domain/engineer-proposal.entity";

@CustomRepository(EngineerProposal)
export default class EngineerProposalRepository extends Repository<EngineerProposal>{
  
  public async findOneByUserAndProject(userId: number, projectId: number): Promise<EngineerProposal>{
      return await this.findOne({
        where: {isDeleted: false, userId: Equal(userId), projectId: Equal(projectId), }
      })
    }
}