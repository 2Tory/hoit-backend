// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import WbsService from '../service/wbs.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports
import { User, WbsDto } from 'common-nestjs';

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
}
