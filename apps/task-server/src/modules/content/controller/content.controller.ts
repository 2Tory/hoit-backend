// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  IssueCreateDto,
  TaskCreateDto,
  TaskGetOneDto,
  TaskUpdateDto,
  User,
  IssueGetOneDto,
  IssueUpdateDto,
  TaskGetListDto,
  ContentListDto,
  ContentUpdateStatusDto,
  TaskDataDto,
  IssueDataDto,
  GetTaskCreateDataDto,
  TaskGetCreateDataDto,
} from 'common-nestjs';

// ** Module Imports
import ContentService from '../service/content.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class ContentController {
  constructor(private readonly contentService: ContentService) {}

  /**
   * 업무 생성 데이터 조회
   * @param data 업무 생성 데이터 조회 요청 DTO
   * @returns 업무 생성 데이터
   */
  @MessagePattern('content.get.create.data')
  public async getCreateData(
    @Payload() data: { user: User; dto: GetTaskCreateDataDto },
  ): Promise<TaskGetCreateDataDto> {
    return this.contentService.getCreateData(data.user, data.dto);
  }

  /**
   * 업무 생성
   * @param data 업무 생성 요청 DTO
   * @returns 업무 생성 성공 여부
   */
  @MessagePattern('content.create.task')
  public async create(
    @Payload() data: { user: User; dto: TaskCreateDto },
  ): Promise<TaskDataDto> {
    return this.contentService.createTask(data.user, data.dto);
  }

  /**
   * 업무 수정
   * @param data 업무 수정 요청 DTO
   * @returns 업무 수정 성공 여부
   */
  @MessagePattern('content.update.task')
  public async update(
    @Payload() data: { user: User; dto: TaskUpdateDto },
  ): Promise<TaskDataDto> {
    return this.contentService.updateTask(data.user, data.dto);
  }

  /**
   * 업무 조회
   * @param data 업무 조회 요청 DTO
   * @returns 업무 정보
   */
  @MessagePattern('content.get.one.task')
  public async getOne(
    @Payload() data: { user: User; dto: TaskGetOneDto },
  ): Promise<TaskDataDto> {
    return this.contentService.getTask(data.user, data.dto);
  }

  /**
   * 이슈 생성
   * @param data 이슈 생성 요청 DTO
   * @returns 이슈 생성 성공 여부
   */
  @MessagePattern('content.create.issue')
  public async createIssue(
    @Payload() data: { user: User; dto: IssueCreateDto },
  ): Promise<IssueDataDto> {
    return this.contentService.createIssue(data.user, data.dto);
  }

  /**
   * 이슈 조회
   * @param data 이슈 조회 요청 DTO
   * @returns 이슈 정보
   */
  @MessagePattern('content.get.one.issue')
  public async getOneIssue(
    @Payload() data: { user: User; dto: IssueGetOneDto },
  ): Promise<IssueDataDto> {
    return this.contentService.getIssue(data.user, data.dto);
  }

  /**
   * 이슈 수정
   * @param data 이슈 수정 요청 DTO
   * @returns 이슈 수정 성공 여부
   */
  @MessagePattern('content.update.issue')
  public async updateIssue(
    @Payload() data: { user: User; dto: IssueUpdateDto },
  ): Promise<IssueDataDto> {
    return this.contentService.updateIssue(data.user, data.dto);
  }

  /**
   * 콘텐츠 목록 조회
   * @param data 콘텐츠 목록 조회 요청 DTO
   * @returns 콘텐츠 목록
   */
  @MessagePattern('content.get.list')
  public async getList(
    @Payload() data: { user: User; dto: TaskGetListDto },
  ): Promise<ContentListDto> {
    return this.contentService.getList(data.user, data.dto);
  }

  /**
   * 콘텐츠 상태 수정
   * @param data 콘텐츠 상태 수정 요청 DTO
   * @returns 콘텐츠 상태 수정 성공 여부
   */
  @MessagePattern('content.update.status')
  public async updateStatus(
    @Payload() data: { user: User; dto: ContentUpdateStatusDto },
  ): Promise<boolean> {
    return this.contentService.updateStatus(data.user, data.dto);
  }
}
