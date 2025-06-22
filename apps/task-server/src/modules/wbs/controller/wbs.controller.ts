// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import WbsService from '../service/wbs.service';
import {
  GetUser,
  RequestWbsChangeNameDto,
  RequestWbsCreateDto,
  RequestWbsUpdateDto,
  User,
  WbsDto,
  WbsGetDto,
  WbsGetRequestDto,
} from 'common-nestjs';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/wbs', version: '1' })
export default class WbsController {
  constructor(private readonly Service: WbsService) {}

  /**
   * WBS 전체 리스트 조회
   */
  @MessagePattern('wbs.find.all')
  public async findAll(@Payload() user: User): Promise<WbsDto[]> {
    return await this.Service.findAll();
  }

  @MessagePattern('wbs.create')
  async createWbs(
    @Payload()
    data: {
      user: User;
      dto: RequestWbsCreateDto;
    },
  ) {
    return await this.Service.createWbs(data.user, data.dto);
  }

  @MessagePattern('wbs.change.name')
  async changeWbsName(
    @Payload()
    data: {
      user: User;
      dto: RequestWbsChangeNameDto;
    },
  ) {
    return await this.Service.changeWbsTitle(data.user, data.dto);
  }

  @MessagePattern('wbs.get')
  async getWbs(
    @Payload()
    data: {
      user: User;
      dto: WbsGetRequestDto;
    },
  ): Promise<WbsGetDto> {
    return await this.Service.getWbs(data.user, data.dto);
  }

  @MessagePattern('wbs.update')
  async updateWbs(
    @Payload()
    data: {
      user: User;
      dto: RequestWbsUpdateDto;
    },
  ): Promise<WbsGetDto> {
    return await this.Service.updateWbs(data.user, data.dto);
  }
}
