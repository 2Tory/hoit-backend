// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  IssueCreateDto,
  TaskCreateDto,
  TaskGetOneDto,
  TaskDto,
  IssueDto,
  TaskUpdateDto,
  User,
  IssueGetOneDto,
  IssueUpdateDto,
  TaskGetListDto,
  ContentListDto,
} from 'common-nestjs';

// ** Module Imports
import ContentService from '../service/content.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @MessagePattern('content.create.task')
  public async create(
    @Payload() data: { user: User; dto: TaskCreateDto },
  ): Promise<TaskDto> {
    console.log(data.user);
    return this.contentService.createTask(data.user, data.dto);
  }

  @MessagePattern('content.update.task')
  public async update(
    @Payload() data: { user: User; dto: TaskUpdateDto },
  ): Promise<TaskDto> {
    return this.contentService.updateTask(data.user, data.dto);
  }

  @MessagePattern('content.get.one.task')
  public async getOne(
    @Payload() data: { user: User; dto: TaskGetOneDto },
  ): Promise<TaskDto> {
    return this.contentService.getTask(data.user, data.dto);
  }

  @MessagePattern('content.create.issue')
  public async createIssue(
    @Payload() data: { user: User; dto: IssueCreateDto },
  ): Promise<IssueDto> {
    return this.contentService.createIssue(data.user, data.dto);
  }

  @MessagePattern('content.get.one.issue')
  public async getOneIssue(
    @Payload() data: { user: User; dto: IssueGetOneDto },
  ): Promise<IssueDto> {
    return this.contentService.getIssue(data.user, data.dto);
  }

  @MessagePattern('content.update.issue')
  public async updateIssue(
    @Payload() data: { user: User; dto: IssueUpdateDto },
  ): Promise<IssueDto> {
    return this.contentService.updateIssue(data.user, data.dto);
  }

  @MessagePattern('content.get.list')
  public async getList(
    @Payload() data: { user: User; dto: TaskGetListDto },
  ): Promise<ContentListDto> {
    return this.contentService.getList(data.user, data.dto);
  }
}
