// ** Nest Imports
import { Injectable, Logger } from "@nestjs/common";

// ** Custom Module Imports
import ProfileRepository from "../repository/profile.repository";
import ActivityHistoryRepository from "../repository/activity-history.repository";
import AwardsRepository from "../repository/awards.repository";
import CareerRepository from "../repository/career.repository";
import CertificateRepository from "../repository/certificate.repository";
import InterestedRepository from "../repository/interested.repository";
import ProfileStackRepository from "../repository/profile-stack.repository";
import ProfilePositionRepository from "../repository/profile-position.repository";
import ProfileUrlRepository from "../repository/profile-url.repository";

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class ProfileService {
    constructor(
        private readonly profileRepository: ProfileRepository,
        private readonly activityHistoryRepository: ActivityHistoryRepository,
        private readonly awardsRepository: AwardsRepository,
        private readonly careerRepository: CareerRepository,
        private readonly certificateRepository: CertificateRepository,
        private readonly interestedRepository: InterestedRepository,
        private readonly profilePositionRepository: ProfilePositionRepository,
        private readonly profileStackRepository: ProfileStackRepository,
        private readonly profileUrlRepository: ProfileUrlRepository
    ){}


    private logger = new Logger(ProfileService.name);
}