// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  RequestWbsChangeNameDto,
  RequestWbsCreateDto,
  RequestWbsUpdateDto,
  User,
  WbsChangeNameDto,
  WbsCreateDto,
  WbsDto,
  WbsGetDto,
  WbsGetRequestDto,
} from 'common-nestjs';

// ** Module Imports
import WbsService from '../service/wbs.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/wbs', version: '1' })
export default class WbsController {
  constructor(private readonly Service: WbsService) {}

  /**
   * WBS 전체 리스트 조회
   * @param user 사용자
   * @returns WBS 목록
   */
  @MessagePattern('wbs.find.all')
  public async findAll(@Payload() user: User): Promise<WbsDto[]> {
    return await this.Service.findAll();
  }

  /**
   * 프로젝트 WBS 리스트 조회
   * @param data 사용자와 프로젝트 UID
   * @returns WBS 목록
   */
  @MessagePattern('wbs.project.find.all')
  public async findProjectWbsAll(
    @Payload() data: { user: User; projectUid: string },
  ): Promise<WbsDto[]> {
    return await this.Service.findAllByProject(data.projectUid);
  }

  /**
   * WBS 생성
   * @param data WBS 생성 요청 DTO
   * @returns WBS 생성 성공 여부
   */
  @MessagePattern('wbs.create')
  async createWbs(
    @Payload()
    data: {
      user: User;
      dto: RequestWbsCreateDto;
    },
  ): Promise<WbsCreateDto> {
    return await this.Service.createWbs(data.user, data.dto);
  }

  /**
   * WBS 이름 변경
   * @param data WBS 이름 변경 요청 DTO
   * @returns WBS 이름 변경 성공 여부
   */
  @MessagePattern('wbs.change.name')
  async changeWbsName(
    @Payload()
    data: {
      user: User;
      dto: RequestWbsChangeNameDto;
    },
  ): Promise<WbsChangeNameDto> {
    return await this.Service.changeWbsTitle(data.user, data.dto);
  }

  /**
   * WBS 조회
   * @param data WBS 조회 요청 DTO
   * @returns WBS 정보
   */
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

  /**
   * WBS 수정
   * @param data WBS 수정 요청 DTO
   * @returns WBS 수정 성공 여부
   */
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
