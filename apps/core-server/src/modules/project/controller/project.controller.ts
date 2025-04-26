// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import ProjectService from '../service/project.service';
import { RequestProjectSaveDto } from 'common-nestjs';
import { RequestProjectUpdateDto } from 'common-nestjs';
import { User } from 'common-nestjs';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/project', version: '1' })
export default class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  /**
   * 프로젝트 저장
   */
  @MessagePattern('project.save')
  public async save(
    @Payload()
    data: {
      user: User;
      dto: RequestProjectSaveDto;
    },
  ) {}

  /**
   * 프로젝트 수정
   */
  @MessagePattern('project.update')
  public async update(
    @Payload()
    data: {
      user: User;
      dto: RequestProjectUpdateDto;
    },
  ) {}

  /**
   * 프로젝트 삭제
   */
  @MessagePattern('project.softdelete')
  public async softDelete(
    @Payload()
    data: {
      user: User;
      projectId: number;
    },
  ) {}

  /**
   * 프로젝트 전체
   */
  @MessagePattern('project.findall')
  public async findAll(user: User) {}

  /**
   * 프로젝트 단일 조회
   */
  @MessagePattern('project.findall')
  public async findOne(
    @Payload()
    data: {
      user: User;
      projectId: number;
    },
  ) {}
}
