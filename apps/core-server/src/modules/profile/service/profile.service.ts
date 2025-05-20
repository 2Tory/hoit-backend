import { comparePassword } from 'common-nestjs';
// ** Nest Imports
import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

// ** Custom Module Imports
import ProfileRepository from '../repository/profile.repository';
import ActivityHistoryRepository from '../repository/activity-history.repository';
import AwardsRepository from '../repository/awards.repository';
import CareerRepository from '../repository/career.repository';
import CertificateRepository from '../repository/certificate.repository';
import InterestedRepository from '../repository/interested.repository';
import ProfileStackRepository from '../repository/profile-stack.repository';
import ProfilePositionRepository from '../repository/profile-position.repository';
import ProfileUrlRepository from '../repository/profile-url.repository';
import UserService from '../../user/service/user.service';
import User from '../../user/domain/user.entity';
import { ProfileMapper } from '../mapper/profile.mapper';

// ** Utils Imports
import { ConflictException } from 'common-nestjs';

// ** Dto, Enum Imports
import { RequestProfileSaveDto } from 'common-nestjs';
import Profile from '../domain/profile.entity';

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
    private readonly profileUrlRepository: ProfileUrlRepository,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
  ) {}

  private logger = new Logger(ProfileService.name);

  private mapper = new ProfileMapper();

  /**
   * 프로필 저장
   * @description: 유저 프로필 정보를 저장합니다
   */
  public async save(user: User, dto: RequestProfileSaveDto): Promise<Profile> {
    // user 기본정보 수정
    const basic = await this.userService.update(user, dto);

    // 기존 프로필 존재 여부 확인
    const existingProfile = await this.profileRepository.findOneByUserId(user);

    if (existingProfile) {
      throw new ConflictException('이미 프로필이 존재합니다.');
    }

    // 프로필 저장
    const profileInfo = this.mapper.toEntityFromSaveProfile(user, dto)
    console.log(profileInfo)
    const profile = await this.profileRepository.save(profileInfo)

    // 포지션 저장
    for (const position of dto.addPositions ?? []) {
      const positionInfo = this.mapper.toEntityFromSaveProfilePosition(
        profile,
        position,
      );
      await this.profilePositionRepository.save(positionInfo);
    }

    // 경력 저장
    for (const experience of dto.experiences ?? []) {
      const experienceInfo = this.mapper.toEntityFromSaveCareer(
        profile,
        experience,
      );
      await this.careerRepository.save(experienceInfo);
    }

    // 기술스택 저장
    for (const stack of dto.stacks ?? []) {
      const stackInfo = this.mapper.toEntityFromSaveProfileStack(
        profile,
        stack,
      );
      await this.profileStackRepository.save(stackInfo);
    }

    // 수상경력 저장
    for (const award of dto.awards ?? []) {
      const awardInfo = this.mapper.toEntityFromSaveAwards(profile, award);
      await this.awardsRepository.save(awardInfo);
    }

    // 자격증 저장
    for (const certificate of dto.certificates ?? []) {
      certificate['profileId'] = profile;
      const certificateInfo = this.mapper.toEntityFromSaveCertificates(
        profile,
        certificate,
      );
      await this.certificateRepository.save(certificateInfo);
    }

    // 활동 경력 저장
    for (const activity of dto.activityHistories ?? []) {
      const activityInfo = this.mapper.toEntityFromSaveActivityHistory(
        profile,
        activity,
      );
      await this.activityHistoryRepository.save(activityInfo);
    }

    // 관심분야 저장
    for (const interest of dto.interested ?? []) {
      const interestedInfo = this.mapper.toEntityFromSaveProfileInterested(
        profile,
        interest,
      );
      await this.interestedRepository.save(interestedInfo);
    }

    // URL 저장
    for (const url of dto.urls ?? []) {
      url['profileId'] = profile;
      const urlInfo = this.mapper.toEntityFromSaveProfileUrls(profile, url);
      await this.profileUrlRepository.save(urlInfo);
    }

    return await this.findOne(user);
  }

  
  /**
   * 프로필 조회
   * @description: 유저 프로필 정보를 조회합니다.
   */
  public async findOne(user: User): Promise<Profile> {
    return await this.profileRepository.findOneByUserId(user)
  }
}
