// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';

// ** Module Imports
import ProfileService from '../service/profile.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/profile', version: '1' })
export default class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  /**
   * 프로필 저장
   */
  @MessagePattern('profile.save')
  public async save() {}

  /**
   * 프로필 수정
   */
  @MessagePattern('profile.update')
  public async update() {}

  /**
   * 프로필 이미지 수정
   */
  @MessagePattern('profile.update.image')
  public async updateProfileImage(data: string) {}

  /**
   * 엔지니어 프로필 정보 단일 조회
   */
  @MessagePattern('profile.findone')
  public async findOne() {}

  /**
   * 엔지니어 프로필 최소정보(이름, 프로필명) 조회
   */
  @MessagePattern('profile.findone.simple')
  public async findOneSimple() {}

  /**
   * 엔지니어 프로필 정보 전체 조회
   */
  @MessagePattern('profile.findall')
  public async findAll() {}

  /**
   * 엔지니어 프로필 관심 등록/취소
   */
  @MessagePattern('interest.save')
  public async saveProfileInterest() {}

  /**
   * 엔지니어 프로필 관심 등록/취소
   */
  @MessagePattern('block.save')
  public async saveProfileBlock() {}

  /**
   * 프로필 경력 스펙 요약정보 조회
   */
  @MessagePattern('profile.findone.summary')
  public async findOneSummary() {}

  /**
   * 프로필 경력 스펙 요약정보 조회
   */
  @MessagePattern('profile.update.isprofile')
  public async updateIsProfile() {}

}
