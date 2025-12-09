// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import EngineerService from '../service/engineer.service';
import {
  RequestSaveProposalDto,
  RequestSaveSupportDto,
  RequestUpdateProposalDto,
  RequestUpdateSupportDto,
  User,
} from 'common-nestjs';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/engineer', version: '1' })
export default class EngineerController {
  constructor(private readonly engineerService: EngineerService) {}

  /**
   * 매칭 프로젝트 리스트 조회
   */
  @MessagePattern('enginner.find.all')
  public async findAll(
    @Payload() data: { user: User; career?: string; stack?: string },
  ) {
    return await this.engineerService.findAll(
      data.user,
      data.career,
      data.stack,
    );
  }

  /**
   * 프로젝트 참여 제안 요청
   */
  @MessagePattern('enginner.save.proposal')
  public async saveProposal(
    @Payload()
    data: {
      user: User;
      dto: RequestSaveProposalDto;
    },
  ) {
    return await this.engineerService.saveProposal(data.user, data.dto);
  }

  /**
   * 프로젝트 참여 제안 상태 변경
   */
  @MessagePattern('enginner.update.proposal')
  public async updateProposal(
    @Payload()
    data: {
      user: User;
      dto: RequestUpdateProposalDto;
    },
  ) {
    return await this.engineerService.updateProposal(data.user, data.dto);
  }

  /**
   * 프로젝트 참여 지원 요청
   */
  @MessagePattern('enginner.save.support')
  public async saveSupport(
    @Payload()
    data: {
      user: User;
      dto: RequestSaveSupportDto;
    },
  ) {
    return await this.engineerService.saveSupport(data.user, data.dto);
  }
  /**
   * 프로젝트 참여 지원 상태 변경
   */
  @MessagePattern('enginner.update.support')
  public async updateSupport(
    @Payload()
    data: {
      user: User;
      dto: RequestUpdateSupportDto;
    },
  ) {
    return await this.engineerService.updateSupport(data.user, data.dto);
  }
}
