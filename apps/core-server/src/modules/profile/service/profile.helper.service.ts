import {
  InternalServerErrorException,
  NotFoundException,
  ProfileLevel,
} from 'common-nestjs';
// ** Nest Imports
import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';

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
import { ProfileMapper } from '../mapper/profile.mapper';

// ** Utils Imports

// ** Dto, Enum Imports
import { Transactional } from 'typeorm-transactional';
import ProfileSearchKeywordRepository from '../repository/profile.search.repository';
import { ProfileResponseMapper } from '../mapper/profile.response.mapper';
import Profile from '../domain/profile.entity';
import { Equal } from 'typeorm';
import Career from '../domain/career.entity';
import SearchService from '../../search/service/search.service';

@Injectable()
export default class ProfileHelperService {
  static default: any;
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
    private readonly profileSearchKeywordRepository: ProfileSearchKeywordRepository,
    @Inject(forwardRef(() => SearchService))
        private readonly searchService: SearchService
  ) {}

  private logger = new Logger(ProfileHelperService.name);

  /**
   * 유저의 프로필을 제거합니다.
   * @param userId 유저 id
   * @returns profileId 프로필 아이디
   */
  @Transactional()
  public async softDelete(userId: number): Promise<number> {
    try {
      const profile = await this.profileRepository.findOneByUserId(userId);
      if (profile) {
        const profileId = profile.profileId;

        await this.activityHistoryRepository.softDeleteWithUpdate(profileId);
        await this.awardsRepository.softDeleteWithUpdate(profileId);
        await this.careerRepository.softDeleteWithUpdate(profileId);
        await this.certificateRepository.softDeleteWithUpdate(profileId);
        await this.interestedRepository.softDeleteWithUpdate(profileId);
        await this.profilePositionRepository.softDeleteWithUpdate(profileId);
        await this.profileStackRepository.softDeleteWithUpdate(profileId);
        await this.profileUrlRepository.softDeleteWithUpdate(profileId);

        await this.profileRepository.softDeleteWithUpdate(profileId);

        await this.searchService.updateProfileIsDeleted(profileId)

        return profile.profileId;
      }
      return -1;
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '프로필 삭제 중 오류가 발생했습니다.',
      );
    }
  }
  /**
   * 최근 검색어 전체 삭제
   * @description 회원탈퇴시 최근 검색어 전체 삭제
   */
  public async softDeleteWithUpdateByUserId(userId: number): Promise<void> {
    await this.profileSearchKeywordRepository.softDeleteWithUpdateByUserId(
      userId,
    );
  }

  /**
   * 프로필 아이디로 정보 조회
   * @describe 프로필 정보 조회
   */
  public async findOneByProfileId(profileId: number): Promise<void> {
    const profile = await this.profileRepository.findOne({
      where: { profileId, isDeleted: false },
    });

    if (!profile) throw new NotFoundException('존재하지 않는 프로필입니다.');
  }

  /**
   * 프로필 아이디로 정보 조회
   * @describe 프로필 정보 조회
   */
  public async findByIds(projectIds: number[]): Promise<Profile[]> {
    return await this.profileRepository.findByIds(projectIds);
  }

  /**
   * UserId로 프로필 확인
   * @param userId targetUserId
   */
  public async findOneProfile(userId: number): Promise<Profile> {
    return await this.profileRepository.findOneByUserId(userId);
  }

  /**
   * 프로필 아이디로 포지션 조회
   * @describe 프로필 포지션 조회
   */
  public async findPositionsByProfileId(profileId: number): Promise<string[]> {
    const rows = await this.profilePositionRepository.find({
      where: {
        profileId: Equal(profileId),
        isDeleted: false,
      },
      select: ['position'],
      order: { createdDate: 'ASC' },
    });
    return rows.map((r) => r.position);
  }

  /**
   * 프로필 아이디 스택 조회
   * @describe 프로필 스택 조회
   */
  public async findStacksByProfileId(
    profileId: number,
  ): Promise<{ stack: string; level: ProfileLevel }[]> {
    const stacks = await this.profileStackRepository.find({
      where: {
        profileId: Equal(profileId),
        isDeleted: false,
      },
      relations: ['stack'],
      order: { createdDate: 'ASC' },
    });
    return stacks.map((r) => ({
      stack: r.stack!.stack,
      level: r.level,
    }));
  }

  /**
   * 프로필 아이디 커리어 조회
   * @describe 프로필 커리어 조회
   */
  public async findCareersByProfileId(profileId: number): Promise<Career[]> {
    return this.careerRepository.find({
      where: {
        profile: Equal(profileId),
        isDeleted: false,
      },
      select: ['careerId', 'company', 'startCareer', 'endCareer', 'status'],
      order: { startCareer: 'ASC' },
    });
  }
}
