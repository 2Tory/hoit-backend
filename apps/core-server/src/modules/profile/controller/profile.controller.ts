// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import ProfileService from '../service/profile.service';

// ** Swagger Imports

// ** Utils Imports
import { User } from 'common-nestjs';
import { RequestProfileLikeDto } from 'common-nestjs';
import { RequestProfileSaveDto } from 'common-nestjs';

// ** Response Imports

@Controller({ path: '/profile', version: '1' })
export default class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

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
      file?: {
        buffer: Buffer;
        originalname: string;
        mimetype: string;
      };
    },
  ) {}

  /**
   * 프로필 수정
   */
  @MessagePattern('profile.update')
  public async update(
    @Payload()
    data: {
      user: User;
      dto: RequestProfileSaveDto;
      file?: {
        buffer: Buffer;
        originalname: string;
        mimetype: string;
      };
    },
  ) {}

  /**
   * 내 프로필 공개여부 수정
   */
  @MessagePattern('profile.update.isprofile')
  public async updateIsProfile(user: User) {}

  /**
   * Engineer 프로필 정보 전체 조회
   */
  @MessagePattern('profile.findall')
  public async findAll(user: User) {}

  /**
   * Engineer 프로필 정보 단일 조회
   */
  @MessagePattern('profile.findone')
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
  @MessagePattern('profile.findone.me')
  public async findOneMe(user: User) {}

  /**
   * 내 프로필 스펙 요약 정보 조회
   */
  @MessagePattern('profile.findone.summary')
  public async findOneSummary(user: User) {}

  /**
   * Engineer 프로필 최소정보(이름, 프로필명) 조회
   */
  @MessagePattern('profile.findone.simple')
  public async findOneSimple() {}

  /**
   * Engineer 프로필 관심 등록/취소
   */
  @MessagePattern('profile.like.save')
  public async saveProfileInterest(
    @Payload() data: { user: User; dto: RequestProfileLikeDto },
  ) {}

  /**
   * Engineer 프로필 관심 리스트 조회
   */
  @MessagePattern('profile.like.findall')
  public async findAllLike(user: User) {}

  /**
   * Engineer 프로필 차단 등록/취소
   */
  @MessagePattern('profile.block.save')
  public async saveProfileBlock() {}

  /**
   * Engineer 프로필 차단 리스트 조회
   */
  @MessagePattern('profile.block.findall')
  public async findAllBlock(user: User) {}

  /**
   * Engineer 프로필 신고 등록
   */
  @MessagePattern('profile.report.save')
  public async saveProfileReport() {}
}
