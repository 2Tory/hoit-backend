// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  ContentDto,
  TaskCreateDto,
  TaskGetOneDto,
  TaskUpdateDto,
  User,
} from 'common-nestjs';

// ** Module Imports
import ContentService from '../service/content.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @MessagePattern('content.create')
  public async create(
    @Payload() data: { user: User; dto: TaskCreateDto },
  ): Promise<ContentDto> {
    console.log(data.user);
    return this.contentService.createTask(data.user, data.dto);
  }

  @MessagePattern('content.update')
  public async update(
    @Payload() data: { user: User; dto: TaskUpdateDto },
  ): Promise<ContentDto> {
    return this.contentService.updateTask(data.user, data.dto);
  }

  @MessagePattern('content.get.one')
  public async getOne(
    @Payload() data: { user: User; dto: TaskGetOneDto },
  ): Promise<ContentDto> {
    return this.contentService.getTask(data.user, data.dto);
  }
}
