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
  RequestProfileSaveDto,
  RequestProfileUpdateDto,
} from 'common-nestjs';
import Profile from '../domain/profile.entity';
import { ProfileResponseMapper } from '../mapper/profile.response.mapper';

// ** Response Imports

@Controller({ path: '/profile', version: '1' })
export default class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  private mapper = new ProfileResponseMapper();

  /**
   * 프로필 이미지 저장
   */
  @MessagePattern('profile.save.image')
  public async updateProfileImage(
    @Payload()
    data: {
      user: User;
      file: {
        buffer: Buffer;
        originalname: string;
        mimetype: string;
      };
    },
  ) {}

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
  ): Promise<ProfileDto> {
    const profile = await this.profileService.save(data.user, data.dto);
    return await this.mapper.toProfileDto(profile);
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
  ): Promise<ProfileDto> {
    const profile = await this.profileService.update(data.user, data.dto);
    return await this.mapper.toProfileDto(profile);
  }

  /**
   * 내 프로필 공개여부 수정
   */
  @MessagePattern('profile.update.isprofile')
  public async updateIsProfile(user: User) {}

  /**
   * Engineer 프로필 정보 전체 조회
   */
  @MessagePattern('profile.find.all')
  public async findAll(user: User) {}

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
  ) {}

  /**
   * 내 프로필 정보 조회
   */
  @MessagePattern('profile.find.one.me')
  public async findMe(user: User) {}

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
   * 프로필 최근 검색어 조회
   */
  @MessagePattern('profile.find.all.search')
  public async findSearchKeyword(user: User) {}

  /**
   * 프로필 최근 검색어 삭제
   */
  @MessagePattern('profile.softdelete.search')
  public async softDeleteSearchKeyword(
    @Payload()
    data: {
      user: User;
      keywordId: number;
    },
  ) {}

  /**
   * 프로필 검색어 유사 단어 조회
   */
  @MessagePattern('profile.softdelete.search')
  public async findSimilarKeyword(
    @Payload()
    data: {
      user: User;
      keyword: string;
    },
  ) {}
}
