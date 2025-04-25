// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import EngineerProposal from "../domain/engineer-proposal.entity";

@CustomRepository(EngineerProposal)
export default class EngineerProposalRepository extends Repository<EngineerProposal>{}