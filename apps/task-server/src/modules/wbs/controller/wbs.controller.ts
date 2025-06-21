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
    @GetUser() user: User,
    @Payload() payload: RequestWbsCreateDto,
  ) {
    return await this.Service.createWbs(user, payload);
  }

  @MessagePattern('wbs.change.name')
  async changeWbsName(
    @GetUser() user: User,
    @Payload() payload: RequestWbsChangeNameDto,
  ) {
    return await this.Service.changeWbsTitle(user, payload);
  }

  @MessagePattern('wbs.get')
  async getWbs(
    @GetUser() user: User,
    @Payload() payload: any,
  ): Promise<WbsGetDto> {
    return await this.Service.getWbs(user, payload);
  }

  @MessagePattern('wbs.update')
  async updateWbs(
    @GetUser() user: User,
    @Payload() payload: RequestWbsUpdateDto,
  ): Promise<WbsGetDto> {
    return await this.Service.updateWbs(user, payload);
  }
}
