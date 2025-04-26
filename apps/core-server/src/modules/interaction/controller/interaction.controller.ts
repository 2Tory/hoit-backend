// ** Nest Imports
import { Controller } from "@nestjs/common";

// ** Module Imports
import InteractionService from "../service/interaction.service";
import { MessagePattern, Payload } from "@nestjs/microservices";
import { User } from "common-nestjs";
import { RequestProfileLikeDto } from 'common-nestjs';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/interaction', version: '1' })
export default class InteractionController {
  constructor(private readonly interactionService: InteractionService) {}

  /**
   * Engineer 프로필 관심 등록/취소
   */
  @MessagePattern('like.save.profile')
  public async saveProfileInterest(
    @Payload() data: { user: User; dto: RequestProfileLikeDto },
  ) {}

  /**
   * Engineer 프로필 관심 리스트 조회
   */
  @MessagePattern('like.findall.profile')
  public async findAllLike(user: User) {}

  /**
   * Engineer 프로필 차단 등록/취소
   */
  @MessagePattern('block.save.profile')
  public async saveProfileBlock() {}

  /**
   * Engineer 프로필 차단 리스트 조회
   */
  @MessagePattern('block.findall.profile')
  public async findAllBlock(user: User) {}

  /**
   * Engineer 프로필 신고 등록
   */
  @MessagePattern('report.save.profile')
  public async saveProfileReport() {}
}