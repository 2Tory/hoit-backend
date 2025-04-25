// ** Nest Imports
import { Injectable, Logger } from "@nestjs/common";

// ** Custom Module Imports
import EngineerProposalRepository from "../repository/engineer-proposal.repository";
import EngineerSupportRepository from "../repository/engineer-support.repository";

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class EngineerService {
    constructor(
        private readonly engineerProposalRepository: EngineerProposalRepository,
        private readonly engineerSupportRepository: EngineerSupportRepository 
    ){}

    private logger = new Logger(EngineerService.name);
}