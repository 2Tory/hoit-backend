// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import ProfileService from '../service/profile.service';
import User from '../../user/domain/user.entity';

// ** Swagger Imports

// ** Utils Imports

// ** Dto Imports
import {
  ProfileDto,
  ProfileSearchKeywordDto,
  RequestPagingDto,
  RequestProfileImageDto,
  RequestProfileSaveDto,
  RequestProfileStayTimeSaveDto,
  RequestProfileUpdateDto,
} from 'common-nestjs';
import Profile from '../domain/profile.entity';

// ** Response Imports

@Controller({ path: '/profile', version: '1' })
export default class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  /**
   * 프로필 이미지 저장
   */
  @MessagePattern('profile.update.profileImage')
  public async updateProfileImage(
    @Payload()
    data: {
      user: User;
      dto: RequestProfileImageDto;
    },
  ): Promise<{ profileImage: string }> {
    return await this.profileService.updateProfileImage(data.user, data.dto);
  }

  /**
   * 프로필 저장
   */
  @MessagePattern('profile.save')
  public async save(
    @Payload()
    data: {
      user: User;
      dto: RequestProfileSaveDto;
    },
  ): Promise<Profile> {
    return await this.profileService.save(data.user, data.dto);
  }

  /**
   * 프로필 수정
   */
  @MessagePattern('profile.update')
  public async update(
    @Payload()
    data: {
      user: User;
      dto: RequestProfileUpdateDto;
    },
  ): Promise<Profile> {
    return await this.profileService.update(data.user, data.dto);
  }

  /**
   * 내 프로필 공개여부 수정
   */
  @MessagePattern('profile.update.is.profile')
  public async updateIsProfile(user: User): Promise<void> {
    return await this.profileService.updateIsProfile(user);
  }

  /**
   * Engineer 프로필 정보 전체 조회
   */
  @MessagePattern('profile.find.all')
  public async findAll(
    @Payload()
    data: {
      user: User;
      paging: RequestPagingDto;
    },
  ) {
    return await this.profileService.findAll(data.user, data.paging);
  }

  /**
   * Engineer 프로필 정보 단일 조회
   */
  @MessagePattern('profile.find.one')
  public async findOne(
    @Payload()
    data: {
      user: User;
      profileId: number;
    },
  ) {
    return await this.profileService.findOne(data.user, data.profileId);
  }

  /**
   * 내 프로필 정보 조회
   */
  @MessagePattern('profile.find.one.me')
  public async findMe(user: User) {
    return await this.profileService.findOneMe(user);
  }

  /**
   * 내 프로필 스펙 요약 정보 조회
   */
  @MessagePattern('profile.find.one.summary')
  public async findSummary(user: User) {}

  /**
   * Engineer 프로필 최소정보(이름, 프로필명) 조회
   */
  @MessagePattern('profile.find.one.simple')
  public async findSimple() {}

  /**
   * Engineer 기술 스택 조회
   */
  @MessagePattern('profile.find.all.stack')
  public async findAllStack() {}

  /**
   * 프로필 검색
   */
  @MessagePattern('profile.search.keyword')
  public async findSearchProfile(
    @Payload()
    data: {
      user: User;
      paging: RequestPagingDto;
      keyword: string;
    },
  ) {
    return await this.profileService.findSearchProfile(
      data.user,
      data.keyword,
      data.paging,
    );
  }

  /**
   * 프로필 최근 검색어 조회
   */
  @MessagePattern('profile.find.all.search')
  public async findSearchKeyword(
    user: User,
  ): Promise<ProfileSearchKeywordDto[]> {
    return await this.profileService.findSearchKeyword(user);
  }

  /**
   * 프로필 최근 검색어 삭제
   */
  @MessagePattern('profile.soft.delete.search')
  public async softDeleteSearchKeyword(
    @Payload()
    data: {
      user: User;
      keywordId: number;
    },
  ) {
    await this.profileService.softDeleteSearchKeyword(
      data.user,
      data.keywordId,
    );
  }

  /**
   * 프로필 검색어 유사 단어 조회
   */
  @MessagePattern('profile.find.keyword')
  public async findSimilarKeyword(
    @Payload()
    data: {
      user: User;
      keyword: string;
    },
  ): Promise<String[]> {
    return await this.profileService.findSimilarKeyword(
      data.user,
      data.keyword,
    );
  }

  /**
   * 프로필 체류시간 생성
   */
  @MessagePattern('profile.stay.time.save')
  public async saveProfileStayTime(
    @Payload()
    data: {
      user: User;
      dto: RequestProfileStayTimeSaveDto;
    },
  ) {
    return await this.profileService.saveProfileStayTime(data.user, data.dto);
  }

  /**
   * 프로필 체류시간 리스트 조회
   */
  @MessagePattern('profile.stay.time.find.list')
  public async findListStayTime(@Payload() user: User) {
    return await this.profileService.findListStayTime(user);
  }
}
