import {
  comparePassword,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
  ProfileSearchKeywordDto,
  ProjectStatus,
  RequestPagingDto,
  RequestProfileImageDto,
  RequestProfileUpdateDto,
  TargetType,
} from 'common-nestjs';
// ** Nest Imports
import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { DataSource, Equal } from 'typeorm';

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
import { Transactional } from 'typeorm-transactional';
import StackService from '../../stack/service/stack.service';
import Stack from '../../stack/domain/stack.entity';
import ProfileSearchKeywordRepository from '../repository/profile.search.repository';
import ProfileSearchKeyword from '../domain/profile.search.entity';
import { ProfileResponseMapper } from '../mapper/profile.response.mapper';
import ProjectService from '../../project/service/project.service';
import { ModuleRef } from '@nestjs/core';

@Injectable()
export default class ProfileSearchKeywordService {
  private userService: UserService;
  constructor(
    private readonly profileSearchKeywordRepository: ProfileSearchKeywordRepository,
  ) {}

  private logger = new Logger(ProfileSearchKeywordService.name);

  private mapper = new ProfileMapper();
  private responseMapper = new ProfileResponseMapper();

  /**
   * 프로필 최신 검색어 조회
   */
  public async findSearchKeyword(
    user: User,
  ): Promise<ProfileSearchKeywordDto[]> {
    const keywordList =
      await this.profileSearchKeywordRepository.findAllSearchKeyword(
        user.userId,
      );
    return this.responseMapper.toProfileKeywordDto(keywordList);
  }

  /**
   * 엔지니어 프로필 검색 - 검색어 저장 및 수정
   * @param userId 유저 ID
   * @param projectId 프로젝트 ID
   * @param keyword 키워드
   * @returns profileSearchKeyword
   */
  @Transactional()
  public async saveKeyword(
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
   * 유사 검색어 조회
   */
  public async findSimilarKeyword(keyword): Promise<ProfileSearchKeyword[]> {
    return await this.profileSearchKeywordRepository.findSimilarKeyword(keyword)
  }
}
