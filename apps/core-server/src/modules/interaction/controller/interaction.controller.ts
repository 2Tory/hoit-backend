// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import InteractionService from '../service/interaction.service';
import {
  BlockProfileDto,
  BlockProjectDto,
  LikeProfileDto,
  LikeProjectDto,
  RequestChatBlockDto,
  RequestProfileBlockDto,
  RequestProfileReportDto,
  RequestProjectBlockDto,
  RequestProjectLikeDto,
  RequestProjectReportDto,
  User,
} from 'common-nestjs';
import { RequestProfileLikeDto } from 'common-nestjs';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/interaction', version: '1' })
export default class InteractionController {
  constructor(private readonly interactionService: InteractionService) {}

  /**
   * Engineer 프로필 관심 등록
   */
  @MessagePattern('like.save.profile')
  public async saveLikeProfile(
    @Payload() data: { user: User; dto: RequestProfileLikeDto },
  ): Promise<string> {
    return await this.interactionService.saveLikeProfile(data.user, data.dto);
  }

  /**
   * Engineer 프로필 관심 리스트 조회
   */
  @MessagePattern('like.find.all.profile')
  public async findAllLikeProfile(user: User): Promise<LikeProfileDto[]> {
    return await this.interactionService.findAllLikeProfile(user)
  }

  /**
   * Engineer 프로필 차단 등록
   */
  @MessagePattern('block.save.profile')
  public async saveBlockProfile(
    @Payload() data: { user: User; dto: RequestProfileBlockDto },
  ) {
    return await this.interactionService.saveBlockProfile(data.user, data.dto);
  }

  /**
   * Engineer 프로필 차단 리스트 조회
   */
  @MessagePattern('block.find.all.profile')
  public async findAllBlockProfile(user: User): Promise<BlockProfileDto[]> {
    return await this.interactionService.findAllBlockProfile(user)
  }

  /**
   * Engineer 프로필 신고 등록
   */
  @MessagePattern('report.save.profile')
  public async saveReportProfile(
    @Payload() data: { user: User; dto: RequestProfileReportDto },
  ) {
    return await this.interactionService.saveReportProfile(data.user, data.dto);
  }

  /**
   * 프로젝트 관심 등록
   */
  @MessagePattern('like.save.project')
  public async saveLikeProject(
    @Payload() data: { user: User; dto: RequestProjectLikeDto },
  ): Promise<string> {
    return await this.interactionService.saveLikeProject(data.user, data.dto);
  }

  /**
   * 프로젝트 관심 리스트 조회
   */
  @MessagePattern('like.find.all.project')
  public async findAllLikeProject(user: User): Promise<LikeProjectDto[]> {
    return await this.interactionService.findAllLikeProject(user);
  }

  /**
   * 프로젝트 차단 등록
   */
  @MessagePattern('block.save.project')
  public async saveBlockProject(
    @Payload() data: { user: User; dto: RequestProjectBlockDto },
  ): Promise<string> {
    return await this.interactionService.saveBlockProject(data.user, data.dto);
  }

  /**
   * 프로젝트 차단 리스트 조회
   */
  @MessagePattern('block.find.all.project')
  public async findAllBlockProject(user: User): Promise<BlockProjectDto[]> {
    return await this.interactionService.findAllBlockProject(user);
  }

  /**
   * 프로젝트 신고 등록
   */
  @MessagePattern('report.save.project')
  public async saveReportProject(
    @Payload() data: { user: User; dto: RequestProjectReportDto },
  ) {
    return await this.interactionService.saveReportProject(data.user, data.dto);
  }

  /**
   *  채팅방 차단 등록/취소
   */
  @MessagePattern('block.save.chat')
  public async saveBlockChat(
    @Payload() data: { user: User; dto: RequestChatBlockDto },
  ) {}
}
