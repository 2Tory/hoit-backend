// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  ProjectInternalRequestDto,
  ProjectMemberCreateRequestDto,
  ProjectMemberListInternalRequestDto,
  ProjectMemberRoleInternalRequestDto,
  ProjectMemberUpdateRequestDto,
  ProjectPartListInternalRequestDto,
  ProjectSettingUpdateDto,
  ProjectStatus,
  RequestProjectSaveDto,
  RequestProjectStayTimeSaveDto,
  RequestProjectTemporarySaveDto,
  RequestProjectUpdateDto,
  User,
} from 'common-nestjs';

// ** Module Imports
import ProjectService from '../service/project.service';

@Controller({ path: '/project', version: '1' })
export default class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  /**
   * /프로젝트 저장
   */
  @MessagePattern('project.save')
  public async save(
    @Payload()
    data: {
      user: User;
      dto: RequestProjectSaveDto;
    },
  ) {
    return await this.projectService.saveProject(data.user, data.dto);
  }

  /**
   * WBS 프로젝트 저장
   */
  @MessagePattern('wbs.project.save')
  public async saveWbs(
    @Payload()
    data: {
      user: User;
      dto: RequestProjectTemporarySaveDto;
    },
  ) {
    return await this.projectService.saveWbsProject(data.user, data.dto, false);
  }

  /**
   * WBS 프로젝트 임시 저장
   */
  @MessagePattern('wbs.project.save.temporary')
  public async saveTemporary(
    @Payload()
    data: {
      user: User;
      dto: RequestProjectTemporarySaveDto;
    },
  ) {
    return await this.projectService.saveWbsProject(data.user, data.dto, true);
  }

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
  ) {
    return await this.projectService.updateProject(data.user, data.dto);
  }

  /**
   * 프로젝트 삭제
   */
  @MessagePattern('project.soft.delete')
  public async softDelete(
    @Payload()
    data: {
      user: User;
      projectId: number;
    },
  ) {
    return await this.projectService.softDeleteProject(
      data.user,
      data.projectId,
    );
  }

  /**
   * 내가 생성한 프로젝트 리스트 전체 조회
   */
  @MessagePattern('project.find.all.me')
  public async findAllMe(
    @Payload() data: { user: User; status: ProjectStatus },
  ) {
    return await this.projectService.findAllMeProject(data.user, data.status);
  }

  /**
   * 프로젝트 리스트 전체 조회
   */
  @MessagePattern('project.find.all')
  public async findAll(@Payload() user: User) {
    return await this.projectService.findAllProjects();
  }

  /**
   * WBS 프로젝트 리스트 전체 조회
   */
  @MessagePattern('project.find.all.wbs')
  public async findAllWbs(@Payload() user: User) {
    return await this.projectService.findAllWbsProjects(user);
  }

  /**
   * 프로젝트 정보 조회
   */
  @MessagePattern('project.find.one')
  public async findOne(
    @Payload()
    data: {
      user: User;
      projectId: number;
    },
  ) {
    return await this.projectService.findOneProject(data.user, data.projectId);
  }

  /**
   * 프로젝트 간단정보(프로젝트명, 수정일, 모집 포지션) 조회
   */
  @MessagePattern('project.find.simple')
  public async findSimple(
    @Payload()
    data: {
      user: User;
      projectId: number;
    },
  ) {}

  /**
   * 참여중인 프로젝트 리스트  조회
   */
  @MessagePattern('project.find.all.participating')
  public async findAllParticipating(user: User) {
    return await this.projectService.findAllParticipating(user);
  }

  /**
   * 프로젝트 검색
   */
  @MessagePattern('project.search.keyword')
  public async findSearchProject(
    @Payload()
    data: {
      user: User;
      keyword: string;
    },
  ) {
    console.log(data.keyword);
    return await this.projectService.findSearchProject(data.user, data.keyword);
  }

  /**
   * 프로젝트 최근 검색어 조회
   */
  @MessagePattern('project.find.all.search')
  public async findSearchKeyword(user: User) {
    return await this.projectService.findSearchKeyword(user);
  }

  /**
   * 프로젝트 최근 검색어 삭제
   */
  @MessagePattern('project.soft.delete.search.keyword')
  public async softDeleteSearchKeyword(
    @Payload()
    data: {
      user: User;
      keywordId: number;
    },
  ) {
    return await this.projectService.softDeleteSearchKeyword(
      data.user,
      data.keywordId,
    );
  }

  /**
   * 프로젝트 검색어 유사 단어 조회
   */
  @MessagePattern('project.find.keyword')
  public async findSimilarKeyword(
    @Payload()
    data: {
      user: User;
      keyword: string;
    },
  ) {
    return await this.projectService.findSimilarKeyword(
      data.user,
      data.keyword,
    );
  }

  /**
   * 프로젝트 정보 조회
   */
  @MessagePattern('project.find.one.internal')
  public async findOneInternal(
    @Payload()
    data: {
      user: User;
      dto: ProjectInternalRequestDto;
    },
  ) {
    return await this.projectService.findOneProjectInternal(
      data.user,
      data.dto,
    );
  }

  /**
   * 프로젝트 리스트 조회
   */
  @MessagePattern('project.find.list.internal')
  public async findProjectListInternal(
    @Payload()
    data: User,
  ) {
    return await this.projectService.findProjectListInternal(data);
  }

  /**
   * 프로젝트 내 멤버 정보 조회
   */
  @MessagePattern('project.find.my.project.list.internal')
  public async findMyProjectListInternal(
    @Payload()
    data: {
      user: User;
      projectUid: string;
    },
  ) {
    return await this.projectService.findMyProjectListInternal(data.projectUid);
  }

  /**
   * 프로젝트 멤버 리스트 조회
   */
  @MessagePattern('project.find.member.list.internal')
  public async findProjectMemberListInternal(
    @Payload()
    data: {
      user: User;
      dto: ProjectMemberListInternalRequestDto;
    },
  ) {
    return await this.projectService.findProjectMemberListInternal(
      data.user,
      data.dto,
    );
  }

  /**
   * 프로젝트 멤버 리스트 조회 외부용
   */
  @MessagePattern('project.find.member.list.external')
  public async findProjectMemberListExternal(
    @Payload()
    data: {
      user: User;
      projectUid: string;
    },
  ) {
    return await this.projectService.findProjectMemberListExternal(
      data.user,
      data.projectUid,
    );
  }

  /**
   * 프로젝트 멤버 수정
   */
  @MessagePattern('project.update.member.internal')
  public async updateProjectMemberInternal(
    @Payload()
    data: {
      user: User;
      dto: ProjectMemberUpdateRequestDto;
    },
  ) {
    return await this.projectService.updateProjectMemberInternal(
      data.user,
      data.dto,
    );
  }

  /**
   * 프로젝트 멤버 삭제
   */
  @MessagePattern('project.soft.delete.member.internal')
  public async softDeleteProjectMemberInternal(
    @Payload()
    data: {
      user: User;
      memberId: number;
    },
  ) {
    return await this.projectService.softDeleteProjectMemberInternal(
      data.user,
      data.memberId,
    );
  }

  /**
   * 프로젝트 멤버 추가
   */
  @MessagePattern('project.add.member.internal')
  public async addProjectMemberInternal(
    @Payload()
    data: {
      user: User;
      projectUid: string;
      dto: ProjectMemberCreateRequestDto;
    },
  ) {
    return await this.projectService.addProjectMemberInternal(
      data.user,
      data.projectUid,
      data.dto,
    );
  }

  /**
   * 프로젝트 파트 리스트 조회
   */
  @MessagePattern('project.find.part.list.internal')
  public async findProjectPartListInternal(
    @Payload()
    data: {
      user: User;
      dto: ProjectPartListInternalRequestDto;
    },
  ) {
    return await this.projectService.findProjectPartListInternal(
      data.user,
      data.dto,
    );
  }

  /**
   * 프로젝트 멤버 여부, 역할 확인
   */
  @MessagePattern('project.find.member.role.internal')
  public async findProjectMemberRoleInternal(
    @Payload()
    data: {
      user: User;
      dto: ProjectMemberRoleInternalRequestDto;
    },
  ) {
    return await this.projectService.findProjectMemberRoleInternal(
      data.user,
      data.dto,
    );
  }

  /**
   * 프로젝트 설정 정보 조회
   */
  @MessagePattern('project.find.setting.internal')
  public async findProjectSettingInternal(
    @Payload()
    data: {
      user: User;
      projectId: number;
    },
  ) {
    return await this.projectService.findProjectSettingInternal(
      data.user,
      data.projectId,
    );
  }

  /**
   * 프로젝트 상태 변경
   */
  @MessagePattern('project.update.status.internal')
  public async updateProjectStatusInternal(
    @Payload()
    data: {
      user: User;
      projectId: number;
      dto: { status: ProjectStatus };
    },
  ) {
    return await this.projectService.updateProjectStatusInternal(
      data.user,
      data.projectId,
      data.dto.status,
    );
  }

  /**
   * 프로젝트 수정
   */
  @MessagePattern('project.update.setting.internal')
  public async updateProjectSettingInternal(
    @Payload()
    data: {
      user: User;
      projectId: number;
      dto: ProjectSettingUpdateDto;
    },
  ) {
    return await this.projectService.updateProjectSettingInternal(
      data.user,
      data.projectId,
      data.dto,
    );
  }

  /**
   * 프로젝트 작업 파트 삭제
   */
  @MessagePattern('project.soft.delete.part.internal')
  public async softDeleteProjectPartInternal(
    @Payload()
    data: {
      user: User;
      partId: number;
    },
  ) {
    return await this.projectService.deleteProjectPartInternal(
      data.user,
      data.partId,
    );
  }

  /**
   * 프로젝트 작업 파트 생성
   */
  @MessagePattern('project.create.part.internal')
  public async createProjectPartInternal(
    @Payload()
    data: {
      user: User;
      projectId: number;
      part: string;
    },
  ) {
    return await this.projectService.createProjectPartInternal(
      data.user,
      data.projectId,
      data.part,
    );
  }

  /**
   * 진행중인 프로젝트 리스트 조회 (Cron용)
   */
  @MessagePattern('dashboard.cron.project.inprogress.list')
  public async findInProgressProjectListInternal() {
    return await this.projectService.findInProgressProjectListInternal();
  }

  /**
   * 프로젝트 체류시간 생성
   */
  @MessagePattern('project.stay.time.save')
  public async saveProjectStayTime(
    @Payload()
    data: {
      user: User;
      dto: RequestProjectStayTimeSaveDto;
    },
  ) {
    return await this.projectService.saveProjectStayTime(data.user, data.dto);
  }

  /**
   * 프로젝트 체류시간 조회
   */
  @MessagePattern('project.stay.time.find.list')
  public async findAverageStayTime(@Payload() user: User) {
    return await this.projectService.findListStayTime(user);
  }
}
