// ** Nest Imports
import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';

// ** Custom Module Imports
import AuthorityRepository from '../repository/authority.repository';

// ** Utils Imports

// ** Dto Imports
import {
  AuthorityDto,
  AuthorityLevelEnum,
  AuthoritySaveRequestDto,
  AuthorityStepEnum,
  AuthorityTypeEnum,
  BadRequestException,
  ForbiddenException,
  ProjectMemberRole,
  User,
} from 'common-nestjs';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export default class AuthorityService {
  constructor(
    private readonly authorityRepository: AuthorityRepository,
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  private logger = new Logger(AuthorityService.name);

  /**
   * 프로젝트 권한 템플릿 조회
   * @returns 권한 템플릿 목록
   */
  public async findTemplate(): Promise<any> {
    try {
      return await this.authorityRepository.find({
        where: { isTemplate: true },
        order: { createdDate: 'DESC' },
      });
    } catch (error) {
      this.logger.error('Error fetching authority templates', error);
      throw error;
    }
  }

  /**
   * 권한 목록 조회
   * @param projectUid 프로젝트 UID
   * @returns 권한 목록
   */
  public async getAuthorityList(projectUid: string): Promise<any[]> {
    return await this.authorityRepository.find({
      where: { projectUid },
      order: { createdDate: 'DESC' },
    });
  }

  /**
   * 권한 생성
   * @param user 사용자 정보
   * @param request 권한 생성 요청 DTO
   */
  public async saveAuthority(
    user: User,
    request: AuthoritySaveRequestDto,
  ): Promise<AuthorityDto[]> {
    // 프로젝트 조회
    const project = await this.userServiceClient
      .send('project.find.one.internal', {
        user,
        dto: {
          projectUid: request.projectUid,
        },
      })
      .toPromise();

    if (!project) {
      throw new NotFoundException('프로젝트를 찾을 수 없습니다.');
    }

    // 프로젝트 멤버 역할 확인
    const userInfo = await this.userServiceClient
      .send('project.find.member.role.internal', {
        user,
        dto: {
          projectUid: request.projectUid,
          memberUid: project?.memberUid,
        },
      })
      .toPromise();

    // 프로젝트 생성자만 권한 생성 가능
    if (userInfo?.role !== ProjectMemberRole.LEADER) {
      throw new ForbiddenException(
        '프로젝트 생성자만 권한을 생성할 수 있습니다.',
      );
    }

    const saved: AuthorityDto[] = [];

    // 템플릿 사용 O
    if (request.isTemplate) {
      const TEMPLATE_DEFINITIONS: Array<{
        step: AuthorityStepEnum;
        type: AuthorityTypeEnum;
        level: AuthorityLevelEnum;
      }> = [
        // 업무 생성
        {
          step: AuthorityStepEnum.CREATE,
          type: AuthorityTypeEnum.TASK_CREATE,
          level: AuthorityLevelEnum.DENY,
        },
        {
          step: AuthorityStepEnum.CREATE,
          type: AuthorityTypeEnum.TASK_EDIT,
          level: AuthorityLevelEnum.DENY,
        },
        // 업무 배정
        {
          step: AuthorityStepEnum.ASSIGN,
          type: AuthorityTypeEnum.WORKER_ASSIGN,
          level: AuthorityLevelEnum.DENY,
        },
        {
          step: AuthorityStepEnum.ASSIGN,
          type: AuthorityTypeEnum.TASK_RES,
          level: AuthorityLevelEnum.OWN_ALLOW,
        },
        {
          step: AuthorityStepEnum.ASSIGN,
          type: AuthorityTypeEnum.REASSIGN_REQ,
          level: AuthorityLevelEnum.OWN_ALLOW,
        },
        {
          step: AuthorityStepEnum.ASSIGN,
          type: AuthorityTypeEnum.REASSIGN,
          level: AuthorityLevelEnum.DENY,
        },
        // 작업 진행
        {
          step: AuthorityStepEnum.PROGRESS,
          type: AuthorityTypeEnum.WORK_EDIT,
          level: AuthorityLevelEnum.OWN_ALLOW,
        },
        {
          step: AuthorityStepEnum.PROGRESS,
          type: AuthorityTypeEnum.STATUS_CHANGE,
          level: AuthorityLevelEnum.OWN_ALLOW,
        },
        // 작업 완료
        {
          step: AuthorityStepEnum.COMPLETE,
          type: AuthorityTypeEnum.COMPLETE_CONFIRM_REQ,
          level: AuthorityLevelEnum.OWN_ALLOW,
        },
        {
          step: AuthorityStepEnum.COMPLETE,
          type: AuthorityTypeEnum.COMPLETE_CONFIRM,
          level: AuthorityLevelEnum.DENY,
        },
      ];

      for (const def of TEMPLATE_DEFINITIONS) {
        const exists = await this.authorityRepository.findOne({
          where: {
            projectUid: request.projectUid,
            step: def.step,
            type: def.type,
            level: def.level,
            isTemplate: true,
            isDeleted: false,
          },
        });
        if (exists) continue;

        const entity = this.authorityRepository.create({
          projectUid: request.projectUid,
          step: def.step,
          type: def.type,
          level: def.level,
          isTemplate: true,
          isDeleted: false,
        });
        const savedEntity = await this.authorityRepository.save(entity);
        saved.push({
          authorityId: savedEntity.authorityId,
          projectUid: savedEntity.projectUid,
          step: savedEntity.step,
          type: savedEntity.type,
          level: savedEntity.level,
          isTemplate: Boolean(savedEntity.isTemplate),
        });
      }
      return saved;
    }

    // 템플릿 사용 X
    if (!request.items || request.items.length === 0) {
      throw new BadRequestException(
        'isTemplate=false일 때는 items 배열이 필수입니다.',
      );
    }
    const items = request.items;

    for (const item of items) {
      const exists = await this.authorityRepository.findOne({
        where: {
          projectUid: request.projectUid,
          step: item.step,
          type: item.type,
          level: item.level,
          isTemplate: false,
          isDeleted: false,
        },
      });
      if (exists) continue;

      const entity = this.authorityRepository.create({
        projectUid: request.projectUid,
        step: item.step,
        type: item.type,
        level: item.level,
        isTemplate: false,
        isDeleted: false,
      });
      const savedEntity = await this.authorityRepository.save(entity);
      saved.push({
        authorityId: savedEntity.authorityId,
        projectUid: savedEntity.projectUid,
        step: savedEntity.step,
        type: savedEntity.type,
        level: savedEntity.level,
        isTemplate: Boolean(savedEntity.isTemplate),
      });
    }

    return saved;
  }

  /**
   * 권한 수정
   * @param authorityId 권한 ID
   * @param level 권한 레벨
   */
  public async updateAuthority(
    authorityId: number,
    level: AuthorityLevelEnum,
  ): Promise<any> {
    try {
      const authority = await this.authorityRepository.findOneBy({
        authorityId,
      });
      if (!authority) {
        throw new NotFoundException(
          `authority ID ${authorityId} 를 찾을 수 없습니다.`,
        );
      }
      authority.level = level;
      return await this.authorityRepository.save(authority);
    } catch (error) {
      this.logger.error(
        `Error updating authority with ID ${authorityId}`,
        error,
      );
      throw error;
    }
  }
}
