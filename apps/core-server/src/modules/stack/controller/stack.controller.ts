// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import { RequestProjectSaveDto } from 'common-nestjs';
import { RequestProjectUpdateDto } from 'common-nestjs';
import { User } from 'common-nestjs';
import StackService from '../service/stack.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/stack', version: '1' })
export default class StackController {
  constructor(private readonly stackService: StackService) {}

  /**
   * 프로젝트 기술 스택 조회
   */
  @MessagePattern('stack.find.all')
  public async findAllStack(
    @Payload()
    data: {
      user: User;
      keyword: string;
    },
  ) {
    return await this.stackService.findAllStack(data.user, data.keyword);
  }
}
