// ** Nest Imports
import { Injectable, Logger } from "@nestjs/common";

// ** Custom Module Imports
import BlockRepository from "../repository/block.repository";
import LikeRepository from "../repository/like.repository";
import ReportRepository from "../repository/report.repository";
import ShareRepository from "../repository/share.repository";

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class InteractionService {
    constructor(
        private readonly blockRepository: BlockRepository,
        private readonly likeRepository: LikeRepository,
        private readonly reportRepository: ReportRepository,
        private readonly shareRepository: ShareRepository
    ){}

    private logger = new Logger(InteractionService.name);
}