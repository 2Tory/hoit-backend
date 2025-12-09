import {
  comparePassword,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
  ProfileSearchKeywordDto,
  ProfileStatus,
  ProfileStayTimeDto,
  ProfileStayTimeListDto,
  RequestPagingDto,
  RequestProfileImageDto,
  RequestProfileStayTimeSaveDto,
  RequestProfileUpdateDto,
  TargetType,
} from 'common-nestjs';
// ** Nest Imports
import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { DataSource, Equal, IsNull, Not } from 'typeorm';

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
import LikeRepository from '../../interaction/repository/like.repository';
import UserService from '../../user/service/user.service';
import User from '../../user/domain/user.entity';
import { ProfileMapper } from '../mapper/profile.mapper';

// ** Utils Imports
import { ConflictException } from 'common-nestjs';

// ** Dto, Enum Imports
import { RequestProfileSaveDto } from 'common-nestjs';
import Profile from '../domain/profile.entity';
import { runOnTransactionCommit, Transactional } from 'typeorm-transactional';
import StackService from '../../stack/service/stack.service';
import ProfileSearchKeywordRepository from '../repository/profile.search.repository';
import ProfileSearchKeyword from '../domain/profile.search.entity';
import { ProfileResponseMapper } from '../mapper/profile.response.mapper';
import SearchService from '../../search/service/search.service';
import ProfileStayTimeRepository from '../repository/profile.stay.time.repository';

@Injectable()
export default class ProfileService {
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
    private readonly likeRepository: LikeRepository,
    private readonly profileStayTimeRepository: ProfileStayTimeRepository,
    @Inject(forwardRef(() => StackService))
    private readonly stackService: StackService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => SearchService))
    private readonly searchService: SearchService,
  ) {}

  private logger = new Logger(ProfileService.name);

  private mapper = new ProfileMapper();
  private responseMapper = new ProfileResponseMapper();

  /**
   * 프로필 이미지 저장
   * @description: 유저 프로필 이미지를 저장합니다
   */
  public async updateProfileImage(
    user: User,
    dto: RequestProfileImageDto,
  ): Promise<{ profileImage: string }> {
    const profile = await this.profileRepository.findOneByUserId(user.userId);

    // 프로필이 등록되어 있는 경우
    if (profile) {
      await this.profileRepository.update(profile.profileId, {
        profileImage: dto.profileImage,
      });
      return { profileImage: dto.profileImage };
    }

    // 프로필 등록이 안된경우 빈값 등록
    const created = this.profileRepository.create({
      userId: user as any,
      profileImage: dto.profileImage,
      profileTitle: '',
      detail: '',
      status: [] as ProfileStatus[],
      isProfile: false,
      badge: false,
      isDeleted: false,
    });
    await this.profileRepository.save(created);

    return { profileImage: created.profileImage };
  }

  /**
   * 프로필 저장
   * @description: 유저 프로필 정보를 저장합니다
   */
  @Transactional()
  public async save(user: User, dto: RequestProfileSaveDto): Promise<Profile> {
    try {
      // user 기본정보 수정
      const basic = await this.userService.update(user, dto);

      // 완성 프로필 있을 때
      const complete = await this.profileRepository.findCompleteByUserId(
        user.userId,
      );
      if (complete) {
        throw new ConflictException('이미 프로필이 존재합니다.');
      }

      // 프로필 이미지만 저장된 미완성 프로필 일 때
      const incomplete = await this.profileRepository.findIncompleteByUserId(
        user.userId,
      );

      // 미완성이면 업데이트, 없으면 신규
      const profile = incomplete
        ? await this.profileRepository.save(
            this.mapper.toEntityFromUpdateImageOnly(incomplete, dto),
          )
        : await this.profileRepository.save(
            this.mapper.toEntityFromSaveProfile(user, dto),
          );

      // 포지션 저장
      for (const position of dto.addPositions ?? []) {
        const positionInfo = this.mapper.toEntityFromSaveProfilePosition(
          profile,
          position,
        );
        await this.profilePositionRepository.save(positionInfo);
      }

      // 경력 저장
      for (const career of dto.careers ?? []) {
        const careerInfo = this.mapper.toEntityFromSaveCareer(profile, career);
        await this.careerRepository.save(careerInfo);
      }

      // 기술스택 저장
      for (const stack of dto.stacks ?? []) {
        // 스택 존재 여부 확인
        const info = await this.stackService.findOrSaveStack(stack);
        const stackInfo = this.mapper.toEntityFromSaveProfileStack(
          profile,
          info,
          stack.level,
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
      runOnTransactionCommit(async () => {
        const saved = await this.profileRepository.findOneByUserId(user.userId);
        await this.searchService.indexProfile(saved);
      });
      return profile;
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof ConflictException) throw error;
      throw new InternalServerErrorException(
        `프로필 저장 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * 프로필 수정
   * @description: 유저 프로필 정보를 수정합니다.
   */
  @Transactional()
  public async update(
    user: User,
    dto: RequestProfileUpdateDto,
  ): Promise<Profile> {
    try {
      // user 기본정보 수정
      const basic = await this.userService.update(user, dto);
      // 기존 프로필 존재 여부 확인
      const existingProfile = await this.profileRepository.findOneByUserId(
        user.userId,
      );

      if (!existingProfile) {
        throw new NotFoundException('해당 프로필이 존재하지 않습니다.');
      }

      if (existingProfile.userId.userId !== user.userId) {
        throw new ForbiddenException('해당 프로필에 대한 권한이 없습니다.');
      }

      // 프로필 수정
      const profileInfo = this.mapper.toEntityFromUpdateProfile(
        existingProfile,
        dto,
      );
      const profile = await this.profileRepository.save(profileInfo);
      // 포지션 추가 및 수정
      for (const position of dto.addPositions ?? []) {
        const exists = await this.profilePositionRepository.findOne({
          where: {
            profileId: Equal(profile.profileId),
            position,
            deletedDate: null,
          },
        });
        if (!exists) {
          const info = this.mapper.toEntityFromSaveProfilePosition(
            profile,
            position,
          );
          await this.profilePositionRepository.save(info);
        }
      }

      // 포지션 삭제
      for (const profilePositionId of dto.delPositionIds ?? []) {
        await this.profilePositionRepository.softDeleteWithUpdate(
          profile.profileId,
          profilePositionId,
        );
      }

      // 경력 추가 및 수정
      let badge = dto.careers && dto.careers.length > 0 ? false : profile.badge;
      for (const info of dto.careers ?? []) {
        const career = this.mapper.toEntityFromUpdateCareer(profile, info);
        if (career.careerId) {
          const exists = await this.careerRepository.findOne({
            where: { careerId: career.careerId, deletedDate: null },
          });

          if (!exists)
            throw new NotFoundException('해당 경력은 존재하지 않습니다.');

          // 경력 삭제
          if (career.isDeleted) {
            await this.careerRepository.softDeleteWithUpdate(
              profile.profileId,
              career.careerId,
            );
            continue;
          } else badge = true;
        }

        await this.careerRepository.save(career);
      }

      // 기술스택 수정
      for (const info of dto.stacks ?? []) {
        const stack = await this.stackService.findOrSaveStack(info);
        const existingProfileStack = await this.profileStackRepository.findOne({
          where: {
            profileId: Equal(profile.profileId),
            stack: Equal(stack.stackId),
            deletedDate: null,
          },
        });
        const stackInfo = this.mapper.toEntityFromUpdateProfileStack(
          profile,
          stack,
          info,
        );
        if (existingProfileStack) {
          stackInfo.profileStackId = existingProfileStack.profileStackId;
          if (stackInfo.isDeleted) {
            await this.profileStackRepository.softDeleteWithUpdate(
              profile.profileId,
              existingProfileStack.profileStackId,
            );
            continue;
          }
        }
        if (stackInfo.isDeleted) {
          continue;
        }
        await this.profileStackRepository.save(stackInfo);
      }

      // 수상경력 수정
      for (const info of dto.awards ?? []) {
        const award = this.mapper.toEntityFromUpdateAwards(profile, info);
        // 존재 여부 확인
        const exists =
          award.awardsId &&
          (await this.awardsRepository.findOne({
            where: { awardsId: award.awardsId, deletedDate: null },
          }));

        if (award.awardsId && !exists) {
          throw new NotFoundException('해당 수상경력은 존재하지 않습니다.');
        }

        // 수상경력 삭제
        if (award.awardsId && award.isDeleted) {
          await this.awardsRepository.softDeleteWithUpdate(
            profile.profileId,
            award.awardsId,
          );
          continue;
        }
        await this.awardsRepository.save(award);
      }

      // 자격증 수정
      for (const info of dto.certificates ?? []) {
        const certificate = this.mapper.toEntityFromUpdateCertificates(
          profile,
          info,
        );

        // 존재 여부 확인
        const exists =
          certificate.certificateId &&
          (await this.certificateRepository.findOne({
            where: {
              certificateId: certificate.certificateId,
              deletedDate: null,
            },
          }));

        if (certificate.certificateId && !exists) {
          throw new NotFoundException('해당 자격증 이력은 존재하지 않습니다.');
        }

        // 자격증 삭제
        if (certificate.certificateId && certificate.isDeleted) {
          await this.certificateRepository.softDeleteWithUpdate(
            profile.profileId,
            certificate.certificateId,
          );
          continue;
        }
        await this.certificateRepository.save(certificate);
      }

      // 활동 경력 수정
      for (const info of dto.activityHistories ?? []) {
        const activity = this.mapper.toEntityFromUpdateActivityHistory(
          profile,
          info,
        );

        // 존재 여부 확인
        const exists =
          activity.activityHistoryId &&
          (await this.activityHistoryRepository.findOne({
            where: {
              activityHistoryId: activity.activityHistoryId,
              deletedDate: null,
            },
          }));

        if (activity.activityHistoryId && !exists) {
          throw new NotFoundException('해당 활동 이력은 존재하지 않습니다.');
        }

        // 활동 이력 삭제
        if (activity.activityHistoryId && activity.isDeleted) {
          await this.activityHistoryRepository.softDeleteWithUpdate(
            profile.profileId,
            activity.activityHistoryId,
          );
          continue;
        }
        await this.activityHistoryRepository.save(activity);
      }

      // 관심분야 수정
      for (const info of dto.addInterested ?? []) {
        const exists = await this.interestedRepository.findOne({
          where: {
            profileId: Equal(profile.profileId),
            field: info,
            deletedDate: null,
          },
        });
        if (!exists) {
          const interest = this.mapper.toEntityFromSaveProfileInterested(
            profile,
            info,
          );
          await this.interestedRepository.save(interest);
        }
      }
      // 관심분야 삭제
      for (const interestedId of dto.delInterested ?? []) {
        const exists = await this.interestedRepository.findOne({
          where: {
            profileId: Equal(profile.profileId),
            interestedId,
            deletedDate: null,
          },
        });
        if (!exists)
          throw new NotFoundException('해당 관심내역이 존재하지 않습니다.');
        await this.interestedRepository.softDeleteWithUpdate(
          profile.profileId,
          interestedId,
        );
      }

      // URL 수정
      for (const info of dto.urls ?? []) {
        const url = this.mapper.toEntityFromUpdateProfileUrls(profile, info);
        const exists =
          url.profileUrlId &&
          (await this.profileUrlRepository.findOne({
            where: { profileUrlId: url.profileUrlId, deletedDate: null },
          }));

        if (url.profileUrlId && !exists) {
          throw new NotFoundException('해당 url 정보는 존재하지 않습니다.');
        }

        // url 삭제
        if (url.profileUrlId && url.isDeleted) {
          await this.profileUrlRepository.softDeleteWithUpdate(
            profile.profileId,
            url.profileUrlId,
          );
          continue;
        }
        await this.profileUrlRepository.save(url);
      }
      runOnTransactionCommit(async () => {
        const updated = await this.profileRepository.findOneByUserId(user.userId);
        await this.searchService.indexProfile(updated);
      });
      return profile;
    } catch (error) {
      this.logger.error(error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        `프로필 수정 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * 프로필 공개여부 수정
   * @description: 유저 프로필 공개여부 수정합니다
   */
  @Transactional()
  public async updateIsProfile(user: User): Promise<void> {
    try {
      const profile = await this.profileRepository.findOne({
        where: { userId: Equal(user.userId), deletedDate: null },
      });

      if (!profile) throw new NotFoundException('프로필이 없습니다.');

      await this.profileRepository.update(profile.profileId, {
        isProfile: !profile.isProfile,
      });

      await this.searchService.updateProfileIsProfile(
        profile.profileId,
        !profile.isProfile,
      );
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        `프로필 공개여부 수정 중 문제가 발생했습니다`,
      );
    }
  }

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
        await this.searchService.updateProfileIsDeleted(profileId);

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
   * 모든 프로필 조회
   * @description 공개된 모든 프로필을 조회합니다.
   */
  public async findAll(
    user: User,
    paging: RequestPagingDto,
  ): Promise<{ data: any[]; total: number }> {
    const [profiles, total] = await this.profileRepository.findAndCount({
      where: {
        isDeleted: false,
        isProfile: true,
      },
      relations: [
        'userId',
        'profileStacks',
        'profileStacks.stack',
        'awards',
        'certificates',
        'profileUrls',
        'profilePositions',
        'careers',
        'activityHistories',
        'interested',
      ],
      order: { createdDate: 'DESC' },
      skip: paging.offset,
      take: paging.pageSize,
    });

    // 좋아요 개수 가져오기
    const enrichedProfiles = await this.enrichProfiles(profiles);

    return {
      data: enrichedProfiles,
      total,
    };
  }

  /**
   * 내 프로필 조회
   * @description: 내 프로필 정보를 조회합니다.
   */
  public async findOneMe(user: User): Promise<Profile> {
    const profile = await this.profileRepository.findOne({
      where: {
        isDeleted: false,
        // isProfile: true,
        userId: Equal(user.userId),
        profileTitle: Not(''),
      },
      relations: [
        'profileStacks',
        'profileStacks.stack',
        'awards',
        'certificates',
        'profileUrls',
        'profilePositions',
        'careers',
        'activityHistories',
        'interested',
        'userId',
      ],
    });
    if (!profile) {
      throw new NotFoundException('프로필이 존재하지 않습니다.');
    }
    const { userId, name, birth, phoneNumber } = profile.userId;
    profile.userId = { userId, name, birth, phoneNumber } as any;

    return profile;
  }

  /**
   * 프로필 조회
   * @description: 유저 프로필 정보를 조회합니다.
   */
  public async findOne(user: User, profileId: number): Promise<Profile> {
    const profile = await this.profileRepository.findOne({
      where: {
        profileId,
        isDeleted: false,
        isProfile: true,
      },
      relations: [
        'profileStacks',
        'profileStacks.stack',
        'awards',
        'certificates',
        'profileUrls',
        'profilePositions',
        'careers',
        'activityHistories',
        'interested',
        'userId',
      ],
    });
    if (!profile) {
      throw new NotFoundException(
        '해당 프로필이 존재하지 않거나 공개되지 않았습니다.',
      );
    }
    const { userId, name, birth } = profile.userId;
    profile.userId = { userId, name, birth } as any;

    return profile;
  }

  /**
   * 프로필 아이디로 정보 조회
   * @describe 프로필 정보 조회
   */
  public async findByIds(projectIds: number[]): Promise<Profile[]> {
    return await this.profileRepository.findByIds(projectIds);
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
   * 프로필 검색
   */
  public async findSearchProfile(
    user: User,
    keyword: string,
    paging: RequestPagingDto,
  ): Promise<{ data: any[]; total: number }> {
    // 검색 키워드 저장
    const keywordInfo = await this.saveKeyword(user.userId, keyword);
    const profiles = await this.profileRepository.findAllByKeyword(
      user.userId,
      keywordInfo.keyword,
      paging,
    );

    const elasticResults = await this.searchService.searchProfiles(
      keywordInfo.keyword,
      paging,
    );
    // 좋아요 개수 가져오기
    const enrichedProfiles = await this.enrichProfiles(elasticResults);

    return { data: enrichedProfiles, total: enrichedProfiles.length };
  }

  /**
   * 프로필 최신 검색어 조회
   */
  public async findSearchKeyword(
    user: User,
  ): Promise<ProfileSearchKeywordDto[]> {
    const keywordList = await this.profileSearchKeywordRepository.find({
      where: { userId: Equal(user.userId), isDeleted: false },
      order: { createdDate: 'DESC' },
      take: 10,
    });
    return this.responseMapper.toProfileKeywordDto(keywordList);
  }

  /**
   * 프로필 키워드 유사 검색어 조회
   */
  public async findSimilarKeyword(
    user: User,
    keyword: string,
  ): Promise<String[]> {
    const stackList = await this.stackService.findSimilarStacks(keyword);
    const positionList =
      await this.profilePositionRepository.findSimilarPositions(keyword);
    const keywordList =
      await this.profileSearchKeywordRepository.findSimilarKeyword(keyword);
    const stacks = stackList.map((s) => s.stack);
    const positions = positionList.map((p) => p.position);
    const keywords = keywordList.map((k) => k.keyword);

    const allKeywords = [...stacks, ...positions, ...keywords];
    return Array.from(new Set(allKeywords));
  }

  /**
   * 프로필 검색어 삭제
   * @param user 로그인 유저 정보
   * @param keywordId 키워드 ID
   */
  @Transactional()
  public async softDeleteSearchKeyword(
    user: User,
    keywordId: number,
  ): Promise<void> {
    try {
      const keyword =
        await this.profileSearchKeywordRepository.findOneByKeywordId(
          user.userId,
          keywordId,
        );
      if (!keyword) {
        throw new NotFoundException('해당 검색어를 찾을 수 없습니다.');
      }
      await this.profileSearchKeywordRepository.softDeleteWithUpdate(
        keyword.keywordId,
      );
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException(
        '프로필 최신 검색어 삭제 중 오류가 발생했습니다.',
      );
    }
  }

  public async findAllForIndexing(): Promise<Profile[]> {
    return await this.profileRepository.findOneByIndexing();
  }


  /**
   * 엔지니어 프로필 검색 - 검색어 저장 및 수정
   * @param userId 유저 ID
   * @param projectId 프로젝트 ID
   * @param keyword 키워드
   * @returns profileSearchKeyword
   */
  @Transactional()
  private async saveKeyword(
    userId: number,
    keyword: string,
  ): Promise<ProfileSearchKeyword> {
    try {
      const keywordLower = keyword.toLowerCase();
      const existingKeyword =
        await this.profileSearchKeywordRepository.findOneByKeyword(
          userId,
          keywordLower,
        );
      if (existingKeyword) {
        existingKeyword.modifiedDate = new Date();
        return await this.profileSearchKeywordRepository.save(existingKeyword);
      } else {
        const entity = this.mapper.toEntityFromKeyword(userId, keyword);
        return await this.profileSearchKeywordRepository.save(entity);
      }
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '프로필 검색어 저장 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 프로필 좋아요 개수
   */
  private async enrichProfiles(profiles: Profile[]) {
    // 좋아요 개수 가져오기
    const likeCounts = await Promise.all(
      profiles.map(async (p) => ({
        profileId: p.profileId,
        count: await this.likeRepository.count({
          where: {
            targetType: TargetType.PROFILE,
            targetId: p.profileId,
            isDeleted: false,
          },
        }),
      })),
    );

    return profiles.map((p) => {
      const like = likeCounts.find((lc) => lc.profileId === p.profileId);
      return {
        ...p,
        userId: p.userId?.userId,
        name: p.userId?.name,
        likeCount: like?.count ?? 0,
      };
    });
  }

  /**
   * 프로필 체류시간 생성
   */
  public async saveProfileStayTime(
    user: User,
    dto: RequestProfileStayTimeSaveDto,
  ): Promise<ProfileStayTimeDto> {
    // 사용자가 본 엔지니어의 프로필 조회
    const profile = await this.profileRepository.findOne({
      where: { profileId: dto.profileId, isDeleted: false },
    });

    if (!profile) {
      throw new NotFoundException('프로필이 존재하지 않습니다.');
    }

    // 프로필 체류시간 저장
    const profileStayTime = this.profileStayTimeRepository.create({
      stayTime: dto.stayTime,
      swipedVideoToSimple: dto.swipedVideoToSimple,
      swipedSimpleToDetail: dto.swipedSimpleToDetail,
      profile: profile,
      user: { userId: +user.userId },
    });

    const savedProfileStayTime = await this.profileStayTimeRepository.save(
      profileStayTime,
    );

    return {
      profileStayTimeId: savedProfileStayTime.profileStayTimeId,
      profileId: savedProfileStayTime.profile.profileId,
      stayTime: Number(savedProfileStayTime.stayTime),
      swipedVideoToSimple: Boolean(savedProfileStayTime.swipedVideoToSimple),
      swipedSimpleToDetail: Boolean(savedProfileStayTime.swipedSimpleToDetail),
    };
  }

  /**
   * 프로필 체류시간 리스트 조회
   */
  public async findListStayTime(user: User): Promise<ProfileStayTimeListDto[]> {
    // 모든 사용자의 프로필 체류시간 조회
    const stayTimeList = await this.profileStayTimeRepository.find({
      where: {
        isDeleted: false,
      },
      relations: ['profile', 'user'],
      order: { createdDate: 'DESC' },
    });

    return stayTimeList
      .filter((stayTime) => stayTime.profile && stayTime.user)
      .map((stayTime) => ({
        profileStayTimeId: stayTime.profileStayTimeId,
        profileId: stayTime.profile.profileId,
        userId: stayTime.user.userId,
        userUid: stayTime.user.userUid,
        stayTime: Number(stayTime.stayTime),
        swipedVideoToSimple: Boolean(stayTime.swipedVideoToSimple),
        swipedSimpleToDetail: Boolean(stayTime.swipedSimpleToDetail),
      }));
  }
}
