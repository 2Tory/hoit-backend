// ** Nest Imports
import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';

// ** Dto Imports
import {
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
  ProjectInternalRequestDto,
  ProjectInternalResponseDto,
  ProjectMemberCreateRequestDto,
  ProjectMemberListInternalRequestDto,
  ProjectMemberListInternalResponseDto,
  ProjectMemberRole,
  ProjectMemberRoleInternalRequestDto,
  ProjectMemberRoleInternalResponseDto,
  ProjectMemberSpot,
  ProjectMemberUpdateRequestDto,
  ProjectPartListInternalRequestDto,
  ProjectPartListInternalResponseDto,
  ProjectResponseDto,
  ProjectSettingUpdateDto,
  ProjectStatus,
  ProposalStatus,
  RequestProjectSaveDto,
  RequestProjectStayTimeSaveDto,
  RequestProjectTemporarySaveDto,
  RequestProjectUpdateDto,
  SupportRole,
  SupportStatus,
  User,
  ProjectStayTimeDto,
  ProjectStayTimeListDto,
} from 'common-nestjs';
import { randomUUID } from 'crypto';
import { Equal, In, IsNull, Not, Raw } from 'typeorm';
import { Transactional } from 'typeorm-transactional';
import EngineerProposalRepository from '../../engineer/repository/engineer-proposal.repository';
import EngineerSupportRepository from '../../engineer/repository/engineer-support.repository';
import StackService from '../../stack/service/stack.service';
import UserRepository from '../../user/repository/user.repository';
import ProjectMember from '../domain/project-member.entity';
import Project from '../domain/project.entity';
import CompetencyRepository from '../repository/competency.repository';
import ProjectMemberRepository from '../repository/project-member.repository';
import ProjectPartRepository from '../repository/project-part.repository';
import ProjectStackRepository from '../repository/project-stack.repository';
import ProjectTagRepository from '../repository/project-tag.repository';
import ProjectStayTimeRepository from '../repository/project.stay.time.repository';
import PortfolioService from '../../portfolio/service/portfolio.service';
import {
  RequestPortfolioSaveDto,
  RequestPortfolioStackSaveDto,
} from 'common-nestjs';

// ** Custom Module Imports
import ProjectRepository from '../repository/project.repository';
import projectSearchKeywordRepository from '../repository/project.search.repository';

@Injectable()
export default class ProjectService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly projectRepository: ProjectRepository,
    private readonly projectMemberRepository: ProjectMemberRepository,
    private readonly projectStackRepository: ProjectStackRepository,
    private readonly projectPartRepository: ProjectPartRepository,
    private readonly projectCompetencyRepository: CompetencyRepository,
    private readonly projectTagRepository: ProjectTagRepository,
    private readonly engineerSupportRepository: EngineerSupportRepository,
    private readonly engineerProposalRepository: EngineerProposalRepository,
    private readonly projectSearchKeywordRepository: projectSearchKeywordRepository,
    private readonly stackService: StackService,
    private readonly projectStayTimeRepository: ProjectStayTimeRepository,
    @Inject(forwardRef(() => PortfolioService))
    private readonly portfolioService: PortfolioService,
  ) {}

  private logger = new Logger(ProjectService.name);

  /**
   * 프로젝트 저장
   */
  @Transactional()
  public async saveProject(
    user: User,
    dto: RequestProjectSaveDto,
    isTemporary = false,
  ) {
    try {
      const project = this.projectRepository.create({
        projectUid: randomUUID(),
        title: dto.title,
        detail: dto.detail,
        form: dto.form,
        recruitmentPeriod: dto.recruitmentPeriod,
        progressPeriod: dto.progressPeriod,
        startDate: dto.startDate,
        endDate: dto.endDate,
        education: dto.personalHistory,
        personalHistory: dto.education,
        location: dto.location,
        status: ProjectStatus.RECRUIT,
        userId: { userId: +user.userId },
      });

      if (isTemporary) {
        project.status = ProjectStatus.TEMP;
      }

      const savedProject = await this.projectRepository.save(project);

      const stack = await Promise.all(
        dto.stack.map((s) => this.stackService.findOrSaveStack(s)),
      );

      const stacks = stack.map((stack) =>
        this.projectStackRepository.create({
          projectId: savedProject,
          stackId: stack,
        }),
      );
      await this.projectStackRepository.save(stacks);

      const parts = dto.part.map((part, i) =>
        this.projectPartRepository.create({
          part,
          personnel: dto.personnel[i],
          projectId: savedProject,
        }),
      );
      await this.projectPartRepository.save(parts);

      const tags = dto.tag.map((tag) =>
        this.projectTagRepository.create({ tag, projectId: savedProject }),
      );
      await this.projectTagRepository.save(tags);

      const competencies = dto.competency.map((competency) =>
        this.projectCompetencyRepository.create({
          competency,
          projectId: savedProject,
        }),
      );
      await this.projectCompetencyRepository.save(competencies);

      const createrMember = this.projectMemberRepository.create({
        projectMemberUid: randomUUID(),
        userId: { userId: +user.userId },
        projectId: savedProject,
        spot: ProjectMemberSpot.MAKER,
        role: ProjectMemberRole.LEADER,
      });
      await this.projectMemberRepository.save(createrMember);

      return savedProject;
    } catch (error) {
      this.logger.error('에러메세지', error.stack);
      throw new InternalServerErrorException(
        `프로젝트 저장 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * WBS 프로젝트 저장
   */
  public async saveWbsProject(
    user: User,
    dto: RequestProjectTemporarySaveDto,
    isTemporary = false,
  ) {
    try {
      const project = this.projectRepository.create({
        projectUid: randomUUID(),
        title: dto.title,
        detail: dto.detail,
        startDate: dto.startDate,
        endDate: dto.endDate,
        recruitmentPeriod: new Date(),
        status: ProjectStatus.PROGRESS,
        userId: { userId: +user.userId },
      });

      if (isTemporary) {
        project.status = ProjectStatus.TEMP;
      }

      const savedProject = await this.projectRepository.save(project);

      const parts = dto.part.map((part, i) =>
        this.projectPartRepository.create({
          part,
          projectId: savedProject,
        }),
      );
      await this.projectPartRepository.save(parts);

      const createrMember = this.projectMemberRepository.create({
        projectMemberUid: randomUUID(),
        userId: { userId: +user.userId },
        projectId: savedProject,
        spot: ProjectMemberSpot.MAKER,
        role: ProjectMemberRole.LEADER,
      });
      await this.projectMemberRepository.save(createrMember);

      return savedProject;
    } catch (error) {
      this.logger.error('에러메세지', error.stack);
      throw new InternalServerErrorException(
        `WBS 프로젝트 저장 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * 프로젝트 정보 조회
   */
  public async findOneProject(user: User, projectId: number) {
    const project = await this.projectRepository.findOne({
      where: {
        projectId,
        isDeleted: false,
      },
      relations: [
        'projectStacks.stackId',
        'projectTags',
        'parts',
        'parts.engineerSupports',
        'parts.engineerProposals',
        'competencies',
        'projectMembers.userId',
        'projectMembers.userId.profileId',
        'projectMembers.partId',
      ],
    });

    if (!project) throw new NotFoundException('프로젝트가 존재하지 않습니다.');

    // 확정자는 멤버 테이블 기준으로 카운트
    const confirmedCount = project.parts.reduce<Record<number, number>>(
      (acc, part) => {
        acc[part.partId] = project.projectMembers.filter(
          (m) =>
            m.partId?.partId === part.partId &&
            m.spot === ProjectMemberSpot.ENGINEER &&
            !m.isDeleted,
        ).length;
        return acc;
      },
      {},
    );

    const partStatus = project.parts.map((part) => {
      // 지원자 = 엔지니어 지원 + 메이커 제안
      const fromSupport =
        part.engineerSupports?.filter(
          (es) =>
            es.support === SupportRole.SUPPORT &&
            es.status === SupportStatus.REQUEST,
        ).length ?? 0;

      const fromProposal =
        part.engineerProposals?.filter(
          (ep) =>
            ep.proposalStatus === ProposalStatus.PROPOSED ||
            ep.proposalStatus === ProposalStatus.ACCEPTED,
        ).length ?? 0;

      const confirmed = confirmedCount[part.partId] ?? 0;

      return {
        partId: part.partId,
        part: part.part,
        recruitment: part.personnel,
        support: fromSupport + fromProposal,
        confirmed,
      };
    });

    const members = project.projectMembers
      .filter((m) => !m.isDeleted)
      .map((member) => ({
        name: member.userId?.name ?? null,
        part: member.partId?.part ?? null,
        role: member.role,
        spot: member.spot,
      }));

    const leader = members.find((m) => m.role === ProjectMemberRole.LEADER);

    return {
      projectId: project.projectId,
      title: project.title,
      detail: project.detail,
      form: project.form,
      leaderName: leader?.name ?? null,
      stacks: project.projectStacks.map((s) => s.stackId.stack),
      tags: project.projectTags.map((t) => t.tag),
      competency: project.competencies.map((c) => c.competency),
      members,
      partStatus,
      recruitmentPeriod: project.recruitmentPeriod,
      education: project.education,
      personalHistory: project.personalHistory,
      location: project.location,
      modifiedDate: project.modifiedDate,
    };
  }

  /**
   * 내가 생성한 프로젝트 조회
   */
  public async findAllMeProject(user: User, status: ProjectStatus) {
    const where: any = { userId: +user.userId, isDeleted: false };
    if (status != null) {
      where.status = status;
    }
    const projects = await this.projectRepository.find({
      where,
      order: {
        createdDate: 'DESC',
      },
      relations: ['parts'],
    });

    if (!projects) throw new NotFoundException('프로젝트가 존재하지 않습니다.');

    const result = await Promise.all(
      projects.map(async (project) => {
        const memberCount = await this.projectMemberRepository.count({
          where: {
            projectId: project.projectId as any,
            isDeleted: false,
          },
        });

        // 확정된 엔지니어 수
        const members = await this.projectMemberRepository.find({
          where: {
            projectId: project.projectId as any,
            isDeleted: false,
          },
          relations: ['partId'],
        });

        const confirmedCount = members.reduce<Record<number, number>>(
          (acc, m) => {
            if (
              m.spot === ProjectMemberSpot.ENGINEER &&
              m.partId?.partId != null
            ) {
              const pid = m.partId.partId;
              acc[pid] = (acc[pid] ?? 0) + 1;
            }
            return acc;
          },
          {},
        );

        // 파트 정보 + 확정자 수
        const parts = project.parts.map((p) => ({
          partId: p.partId,
          part: p.part,
          personnel: p.personnel,
          confirmed: confirmedCount[p.partId] ?? 0,
        }));

        // 모집 기간 기반 마감 여부
        const dDay = this.calculateDday(project.recruitmentPeriod);
        const isTimeClosed = dDay === '마감';

        // 정원 충족 여부
        const isFilledAllParts =
          project.parts.length > 0 &&
          project.parts.every(
            (p) => (confirmedCount[p.partId] ?? 0) >= p.personnel,
          );

        // 상태 전환 필요 여부
        const shouldClose =
          (isTimeClosed || isFilledAllParts) &&
          project.status === ProjectStatus.RECRUIT;
        const shouldReopen =
          !isTimeClosed &&
          !isFilledAllParts &&
          project.status === ProjectStatus.PROGRESS;

        if (shouldClose) {
          await this.projectRepository.update(
            { projectId: project.projectId, isDeleted: false } as any,
            { status: ProjectStatus.PROGRESS },
          );
        } else if (shouldReopen) {
          await this.projectRepository.update(
            { projectId: project.projectId, isDeleted: false } as any,
            { status: ProjectStatus.RECRUIT },
          );
        }

        const statusResponse = shouldClose
          ? ProjectStatus.PROGRESS
          : shouldReopen
          ? ProjectStatus.RECRUIT
          : project.status;

        // 기간 마감이거나 정원 충족이면 '모집 완료' 아니면 'd-day'
        const recruitmentStatus =
          isTimeClosed || isFilledAllParts ? '모집 완료' : dDay;

        return {
          projectId: project.projectId,
          title: project.title,
          detail: project.detail,
          createDate: project.createdDate,
          progressPeriod: project.progressPeriod,
          recruitmentPeriod: project.recruitmentPeriod,
          recruitmentStatus,
          status: statusResponse,
          startDate: project.startDate,
          endDate: project.endDate,
          parts,
          member: memberCount,
        };
      }),
    );

    return result;
  }

  /**
   * 프로젝트 전체 리스트 조회
   */
  public async findAllProjects() {
    const projects = await this.projectRepository.find({
      where: {
        isDeleted: false,
        location: Raw(
          (alias) => `${alias} IS NOT NULL AND TRIM(${alias}) <> ''`,
        ),
      },
      order: { createdDate: 'DESC' },
      relations: [
        'projectStacks.stackId',
        'projectTags',
        'parts.engineerSupports',
        'projectMembers.userId',
      ],
    });

    return projects.map((project) => {
      project.projectMembers.find(
        (m) =>
          m.role === ProjectMemberRole.LEADER ||
          m.role === ProjectMemberRole.CREATER,
      );
      const parts = project.parts.map((p) => ({
        part: p.part,
        personnel: p.personnel,
        supportCount: p.engineerSupports?.length ?? 0,
      }));

      return {
        projectId: project.projectId,
        projectUid: project.projectUid,
        title: project.title,
        detail: project.detail,
        tag: project.projectTags,
        startDate: project.startDate,
        endDate: project.endDate,
        totalPersonnel: project.parts.reduce(
          (total, part) => total + part.personnel,
          0,
        ),
        parts,
        progressRate: project.parts.reduce(
          (total, part) =>
            total +
            part.engineerSupports.filter(
              (es) => es.support === SupportRole.CONFIRM,
            ).length,
          0,
        ),
        status: project.status,
        createDate: project.createdDate,
      };
    });
  }

  /**
   * WBS 프로젝트 리스트 조회
   */
  public async findAllWbsProjects(user: User) {
    const projects = await this.projectRepository.findAllByProjectMember(
      +user.userId,
    );

    return await Promise.all(
      projects.map(async (project) => {
        const projectMembers =
          await this.projectMemberRepository.findAllProjectMembers(
            project.projectId,
          );

        console.log('projectMembers', projectMembers);

        return {
          projectId: project.projectId,
          projectUid: project.projectUid,
          title: project.title,
          detail: project.detail,
          startDate: project.startDate,
          endDate: project.endDate,
          // parts: project.parts.map((p) => ({
          //   partId: p.partId,
          //   part: p.part,
          //   memberCount: projectMembers.filter(
          //     (m) => m?.partId?.partId === p.partId,
          //   ).length,
          // })),
          progressRate: 0,
          status: project.status,
          totalMembers: projectMembers.length,
          projectMembers: projectMembers.map((pm) => ({
            name: pm.userId?.name ?? null,
            part: pm.partId?.part ?? null,
            role: pm.role,
            spot: pm.spot,
          })),
        };
      }),
    );
  }

  /**
   * 참여중인 프로젝트 리스트  조회
   */
  public async findAllParticipating(user: User) {
    const supports = await this.engineerSupportRepository.find({
      where: { userId: +user.userId as any },
      relations: ['projectId'],
    });

    const proposals = await this.engineerProposalRepository.find({
      where: { userId: +user.userId as any },
      relations: ['projectId'],
    });

    const validSupports = supports.filter(
      (s) => s.projectId && !s.projectId.isDeleted,
    );
    const validProposals = proposals.filter(
      (p) => p.projectId && !p.projectId.isDeleted,
    );

    const projectMap = new Map<
      number,
      {
        project: Project;
        status: string;
        engineerProposalId?: number;
        engineerSupportId?: number;
      }
    >();

    // 지원 정보
    for (const s of validSupports) {
      const pid = s.projectId!.projectId;
      projectMap.set(pid, {
        project: s.projectId!,
        status: s.status,
        engineerSupportId: s.engineerSupportId,
      });
    }

    // 제안 정보
    for (const p of validProposals) {
      const pid = p.projectId!.projectId;
      projectMap.set(pid, {
        project: p.projectId!,
        status: p.proposalStatus,
        engineerProposalId: p.engineerProposalId,
      });
    }

    if (projectMap.size === 0) {
      throw new NotFoundException('참여중인 프로젝트가 없습니다.');
    }

    const projectIds = [...projectMap.keys()];

    // parts만 배치
    const enrichedProjects = await this.projectRepository.find({
      where: {
        projectId: In(projectIds),
        isDeleted: false,
      } as any,
      relations: ['parts'],
    });
    const withPartsMap = new Map(enrichedProjects.map((p) => [p.projectId, p]));

    const results = await Promise.all(
      [...projectMap.values()].map(
        async ({ project, status, engineerSupportId, engineerProposalId }) => {
          const withParts = withPartsMap.get(project.projectId) ?? project;

          // 확정된 엔지니어 수
          const members = await this.projectMemberRepository.find({
            where: {
              projectId: project.projectId as any,
              isDeleted: false,
            },
            relations: ['partId'],
          });

          const confirmedCount = members.reduce<Record<number, number>>(
            (acc, m) => {
              if (
                m.spot === ProjectMemberSpot.ENGINEER &&
                m.partId?.partId != null
              ) {
                const pid = m.partId.partId;
                acc[pid] = (acc[pid] ?? 0) + 1;
              }
              return acc;
            },
            {},
          );

          // 정원 충족 여부
          const isFilledAllParts =
            (withParts.parts?.length ?? 0) > 0 &&
            withParts.parts!.every(
              (p) => (confirmedCount[p.partId] ?? 0) >= p.personnel,
            );

          // 모집 기간 기반 마감 여부
          const dDay = this.calculateDday(withParts.recruitmentPeriod);
          const isTimeClosed = dDay === '마감';

          // 상태 전환 판단 (양방향)
          const shouldClose =
            (isTimeClosed || isFilledAllParts) &&
            project.status === ProjectStatus.RECRUIT;

          const shouldReopen =
            !isTimeClosed &&
            !isFilledAllParts &&
            project.status === ProjectStatus.PROGRESS;

          if (shouldClose) {
            await this.projectRepository.update(
              { projectId: withParts.projectId, isDeleted: false } as any,
              { status: ProjectStatus.PROGRESS },
            );
          } else if (shouldReopen) {
            await this.projectRepository.update(
              { projectId: withParts.projectId, isDeleted: false } as any,
              { status: ProjectStatus.RECRUIT },
            );
          }

          const statusResponse = shouldClose
            ? ProjectStatus.PROGRESS
            : shouldReopen
            ? ProjectStatus.RECRUIT
            : project.status;

          // 기간 마감이거나 정원 충족이면 '모집 완료' 아니면 'd-day'
          const recruitmentStatus =
            isTimeClosed || isFilledAllParts ? '모집 완료' : dDay;

          return {
            projectId: withParts.projectId,
            title: withParts.title,
            detail: withParts.detail,
            progressPeriod: withParts.progressPeriod,
            createDate: withParts.createdDate,
            recruitmentPeriod: withParts.recruitmentPeriod,
            recruitmentStatus,
            engineerSupportId,
            engineerProposalId,
            currentStatus: status,
            status: statusResponse,
            isDeleted: withParts.isDeleted,
          };
        },
      ),
    );

    return results;
  }

  /**
   * 프로젝트 수정
   */
  @Transactional()
  public async updateProject(user: User, dto: RequestProjectUpdateDto) {
    const project = await this.projectRepository.findOne({
      where: { projectId: dto.projectId, isDeleted: false },
      relations: ['userId'],
    });
    if (!project) throw new NotFoundException('프로젝트가 존재하지 않습니다.');
    if (+project.userId.userId !== +user.userId) {
      throw new ForbiddenException('프로젝트를 수정할 권한이 없습니다.');
    }

    if (dto.title !== undefined) project.title = dto.title;
    if (dto.detail !== undefined) project.detail = dto.detail;
    if (dto.form !== undefined) project.form = dto.form;
    if (dto.progressPeriod !== undefined)
      project.progressPeriod = dto.progressPeriod;
    if (dto.education !== undefined) project.personalHistory = dto.education;
    if (dto.personalHistory !== undefined)
      project.education = dto.personalHistory;
    if (dto.location !== undefined) project.location = dto.location;

    if (dto.recruitmentPeriod !== undefined) {
      project.recruitmentPeriod = new Date(dto.recruitmentPeriod);
    }
    if (dto.startDate !== undefined) {
      project.startDate = new Date(dto.startDate);
    }
    if (dto.endDate !== undefined) {
      project.endDate = new Date(dto.endDate);
    }

    await this.projectRepository.save(project);

    //스택
    if (dto.stack !== undefined) {
      const pid = project.projectId as any;

      //기존 스택 조회
      const existingRows = await this.projectStackRepository.find({
        where: { projectId: pid },
        relations: ['stackId'],
      });
      const existingIds = new Set(existingRows.map((r) => r.stackId.stackId));

      //중복 제거
      const resolved = await Promise.all(
        dto.stack.map((s) => this.stackService.findOrSaveStack(s)),
      );
      const incomingIds = Array.from(new Set(resolved.map((s) => s.stackId)));

      const toAddIds = incomingIds.filter((id) => !existingIds.has(id));
      const toRemoveIds = existingRows
        .filter((r) => !incomingIds.includes(r.stackId.stackId))
        .map((r) => r.stackId.stackId);

      //제거
      if (toRemoveIds.length) {
        await this.projectStackRepository.delete({
          projectId: pid,
          stackId: In(toRemoveIds) as any,
        });
      }

      //추가
      if (toAddIds.length) {
        const toAddStacks = resolved.filter((s) =>
          toAddIds.includes(s.stackId),
        );
        await this.projectStackRepository.save(
          toAddStacks.map((stack) =>
            this.projectStackRepository.create({
              projectId: project,
              stackId: stack,
            }),
          ),
        );
      }
    }

    //파트
    if (dto.parts !== undefined) {
      const pid = project.projectId as any;

      //기존 파트 조회
      const existingRows = await this.projectPartRepository.find({
        where: { projectId: pid },
      });
      const existingMap = new Map(existingRows.map((r) => [r.part, r]));

      //중복 요청 덮어쓰기
      const incomingMap = new Map(dto.parts.map((p) => [p.part, p.personnel]));

      //신규
      const toAdd: { part: string; personnel: number }[] = [];
      //업데이트
      const toUpdate: typeof existingRows = [];
      //삭제
      const toRemove: string[] = [];

      for (const [part, personnel] of incomingMap) {
        const hit = existingMap.get(part);
        if (!hit) {
          toAdd.push({ part, personnel });
        } else if (hit.personnel !== personnel) {
          hit.personnel = personnel;
          toUpdate.push(hit);
        }
      }
      for (const [part] of existingMap) {
        if (!incomingMap.has(part)) toRemove.push(part);
      }

      //삭제
      if (toRemove.length) {
        await this.projectPartRepository.delete({
          projectId: pid,
          part: In(toRemove),
        });
      }

      //수정
      if (toUpdate.length) {
        await this.projectPartRepository.save(toUpdate);
      }

      //추가
      if (toAdd.length) {
        await this.projectPartRepository.save(
          toAdd.map(({ part, personnel }) =>
            this.projectPartRepository.create({
              projectId: project,
              part,
              personnel,
            }),
          ),
        );
      }
    }

    //태그
    if (dto.tag !== undefined) {
      const pid = project.projectId as any;

      //요청값 중복 제거
      const incoming = Array.from(new Set(dto.tag));

      //현재 저장된 태그 조회
      const existingRows = await this.projectTagRepository.find({
        where: { projectId: pid },
      });
      const existingSet = new Set(existingRows.map((r) => r.tag));

      //차집합
      const toAdd = incoming.filter((tag) => !existingSet.has(tag));
      const toRemove = existingRows
        .filter((r) => !incoming.includes(r.tag))
        .map((r) => r.tag);

      //빠진 것만 삭제
      if (toRemove.length) {
        await this.projectTagRepository.delete({
          projectId: pid,
          tag: In(toRemove),
        });
      }

      //새로 들어온 것만 추가
      if (toAdd.length) {
        await this.projectTagRepository.save(
          toAdd.map((tag) =>
            this.projectTagRepository.create({ projectId: project, tag }),
          ),
        );
      }
    }

    //역량
    if (dto.competency !== undefined) {
      const pid = project.projectId as any;

      const incoming = Array.from(new Set(dto.competency));
      const existingRows = await this.projectCompetencyRepository.find({
        where: { projectId: pid },
      });
      const existingSet = new Set(existingRows.map((r) => r.competency));

      const toAdd = incoming.filter((c) => !existingSet.has(c));
      const toRemove = existingRows
        .filter((r) => !incoming.includes(r.competency))
        .map((r) => r.competency);

      if (toRemove.length) {
        await this.projectCompetencyRepository.delete({
          projectId: pid,
          competency: In(toRemove),
        });
      }
      if (toAdd.length) {
        await this.projectCompetencyRepository.save(
          toAdd.map((c) =>
            this.projectCompetencyRepository.create({
              projectId: project,
              competency: c,
            }),
          ),
        );
      }
    }

    //최신 상태 반환
    const [parts, stacks, tags, comps] = await Promise.all([
      this.projectPartRepository.find({
        where: { projectId: project.projectId as any },
      }),
      this.projectStackRepository.find({
        where: { projectId: project.projectId as any },
        relations: ['stackId'],
      }),
      this.projectTagRepository.find({
        where: { projectId: project.projectId as any },
      }),
      this.projectCompetencyRepository.find({
        where: { projectId: project.projectId as any },
      }),
    ]);

    return {
      projectId: project.projectId,
      title: project.title,
      detail: project.detail,
      form: project.form,
      recruitmentPeriod: project.recruitmentPeriod,
      progressPeriod: project.progressPeriod,
      startDate: project.startDate,
      endDate: project.endDate,
      education: project.education,
      personalHistory: project.personalHistory,
      location: project.location,
      stacks: stacks.map((s) => ({
        stackId: s.stackId.stackId,
        stack: s.stackId.stack,
      })),
      parts: parts.map((p) => ({ part: p.part, personnel: p.personnel })),
      tags: tags.map((t) => t.tag),
      competencies: comps.map((c) => c.competency),
    };
  }

  /**
   * 프로젝트 삭제
   */
  public async softDeleteProject(user: User, projectId: number) {
    const project = await this.projectRepository.findOne({
      where: {
        projectId: projectId,
        isDeleted: false,
      },
      relations: ['userId'],
    });

    if (!project) throw new NotFoundException('프로젝트가 존재하지 않습니다.');

    if (+project.userId.userId !== +user.userId) {
      throw new ForbiddenException('프로젝트를 삭제할 권한이 없습니다.');
    }

    await this.projectRepository.softDelete(projectId);
    await this.projectRepository.update(projectId, { isDeleted: true });
  }

  /**
   * 프로젝트 키워드 검색
   */
  public async findSearchProject(user: User, keyword: string) {
    const projects = await this.projectRepository.find({
      where: {
        isDeleted: false,
        location: Raw(
          (alias) => `${alias} IS NOT NULL AND TRIM(${alias}) <> ''`,
        ),
      },
      order: { createdDate: 'DESC' },
      relations: [
        'parts.engineerSupports',
        'projectStacks.stackId',
        'projectTags',
        'projectMembers.userId',
      ],
    });

    const keywordLower = (keyword ?? '').toLowerCase().trim();

    const existingKeyword = await this.projectSearchKeywordRepository.findOne({
      where: { userId: user.userId as any, keyword },
    });

    if (existingKeyword) {
      existingKeyword.modifiedDate = new Date();
      await this.projectSearchKeywordRepository.save(existingKeyword);
    } else {
      const newKeyword = this.projectSearchKeywordRepository.create({
        userId: +user.userId as any,
        keyword,
      });
      await this.projectSearchKeywordRepository.save(newKeyword);
    }

    // 태그, 스택, 파트 필터링
    const filtered = projects.filter(
      (project) =>
        (project.projectTags ?? []).some((t) =>
          (t.tag ?? '').toLowerCase().includes(keywordLower),
        ) ||
        (project.projectStacks ?? []).some((s) =>
          (s.stackId?.stack ?? '').toLowerCase().includes(keywordLower),
        ) ||
        (project.parts ?? []).some((p) =>
          (p.part ?? '').toLowerCase().includes(keywordLower),
        ),
    );

    return filtered.map((project) => {
      const parts = (project.parts ?? []).map((p) => ({
        part: p.part,
        personnel: p.personnel,
        supportCount: (p.engineerSupports ?? []).length,
      }));

      const totalPersonnel = (project.parts ?? []).reduce(
        (total, part) => total + (part.personnel ?? 0),
        0,
      );

      const progressRate = (project.parts ?? []).reduce(
        (total, part) =>
          total +
          (part.engineerSupports ?? []).filter(
            (es) => es.support === SupportRole.CONFIRM,
          ).length,
        0,
      );

      return {
        projectId: project.projectId,
        projectUid: project.projectUid,
        title: project.title,
        detail: project.detail,
        tag: project.projectTags,
        startDate: project.startDate,
        endDate: project.endDate,
        totalPersonnel,
        parts,
        progressRate,
        status: project.status,
        recruitmentPeriod: project.recruitmentPeriod,
      };
    });
  }

  /**
   * 프로젝트 최근 검색어 조회
   */
  public async findSearchKeyword(user: User) {
    const keywords = await this.projectSearchKeywordRepository.find({
      where: {
        userId: user.userId as any,
        isDeleted: false,
      },
      order: { modifiedDate: 'DESC' },
      take: 10,
    });
    return keywords.map((k) => ({
      keywordId: k.keywordId,
      keyword: k.keyword,
    }));
  }

  /**
   * 프로젝트 최근 검색어 삭제
   */
  public async softDeleteSearchKeyword(
    user: User,
    keywordId: number,
  ): Promise<void> {
    const keyword = await this.projectSearchKeywordRepository.findOne({
      where: {
        keywordId,
        userId: user.userId as any,
        isDeleted: false,
      },
    });

    if (!keyword) {
      throw new NotFoundException('검색어를 찾을 수 없습니다.');
    }

    keyword.isDeleted = true;
    keyword.deletedDate = new Date();

    await this.projectSearchKeywordRepository.save(keyword);
  }

  /**
   * 최근 검색어 전체 삭제
   * @description 회원탈퇴시 최근 검색어 전체 삭제
   */
  public async softDeleteWithUpdateByUserId(userId: number): Promise<void> {
    await this.projectSearchKeywordRepository.softDeleteWithUpdateByUserId(
      userId,
    );
  }

  /**
   * 프로젝트 유사 검색어 조회
   */
  public async findSimilarKeyword(
    user: User,
    keyword: string,
  ): Promise<string[]> {
    const projects = await this.projectRepository.find({
      where: { isDeleted: false },
      relations: ['projectTags', 'projectStacks.stackId', 'parts'],
    });

    const keywordLower = keyword.toLowerCase();
    const result = new Set<string>();

    for (const project of projects) {
      project.projectTags?.forEach((t) => {
        const tag = t.tag;
        if (tag.toLowerCase().includes(keywordLower)) result.add(tag);
      });
      project.projectStacks?.forEach((s) => {
        const stack = s.stackId.stack;
        if (stack.toLowerCase().includes(keywordLower)) result.add(stack);
      });
      project.parts?.forEach((p) => {
        const part = p.part;
        if (part.toLowerCase().includes(keywordLower)) result.add(part);
      });
    }

    return Array.from(result);
  }

  public async findMyProjectId(
    userId: number,
    projectId: number,
  ): Promise<void> {
    const exist = await this.projectRepository.findMyProjectId(
      userId,
      projectId,
    );

    if (!exist) {
      throw new ForbiddenException('해당 프로젝트를 조회할 권한이 없습니다.');
    }
  }

  /**
   * 회원 탈퇴 시, 본인의 프로젝트 정보 제거
   * @param userId 본인 user Id
   */
  @Transactional()
  public async softDeleteMyProjectData(userId: number): Promise<number[]> {
    await this.softDeleteEngineer(userId);
    return await this.softDeleteMyProjectAll(userId);
  }

  /**
   * 프로젝트 합류 멤버 조회
   */
  public async findProjectMembers(projectId: number): Promise<ProjectMember[]> {
    return await this.projectMemberRepository.findAllProjectMembers(projectId);
  }

  /**
   * 메이커의 프로젝트 조회
   */
  public async findMakerProject(userId: number): Promise<Project[]> {
    return await this.projectRepository.findMakerProjects(userId);
  }

  /**
   * 메이커의 프로젝트 전체 삭제
   * @param userId 메이커 userId
   * @returns 메이커의 projectId 배열
   */
  @Transactional()
  private async softDeleteMyProjectAll(userId: number): Promise<number[]> {
    try {
      const projects = await this.projectRepository.find({
        where: { userId: Equal(userId), isDeleted: false },
      });
      const projectIds = projects.map((p) => p.projectId);

      // 프로젝트 속성 삭제
      if (projectIds && projectIds.length > 0) {
        await this.projectCompetencyRepository.softDeleteWithUpdate(projectIds);
        await this.projectPartRepository.softDeleteWithUpdate(projectIds);
        await this.projectStackRepository.softDeleteWithUpdate(projectIds);
        await this.projectTagRepository.softDeleteWithUpdate(projectIds);

        await this.projectRepository.softDeleteWithUpdate(projectIds, userId);
      }
      return projectIds;
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '유저의 프로젝트 전체 제거 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 본인이 참여중인 프로젝트의 멤버 데이터 제거
   * @param userId 본인 유저 ID
   */
  @Transactional()
  private async softDeleteEngineer(userId: number): Promise<void> {
    try {
      await this.projectMemberRepository.softDeleteEngineerWithUpdate(userId);
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '프로젝트 멤버 정보 삭제 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 프로젝트 지원 듀데이트 계산
   */
  private calculateDday(date: Date | string): string {
    const DAY = 24 * 60 * 60 * 1000;
    const toLocalMidnight = (d: Date) =>
      new Date(d.getFullYear(), d.getMonth(), d.getDate());

    const target = new Date(date);
    if (isNaN(target.getTime())) return '마감';

    const today0 = toLocalMidnight(new Date());
    const target0 = toLocalMidnight(target);

    const diffDays = Math.floor((target0.getTime() - today0.getTime()) / DAY);

    if (diffDays < 0) return '마감';
    if (diffDays === 0) return 'D-DAY';
    return `D-${diffDays}`;
  }

  /**
   * 프로젝트 아이디로 정보 조회
   * @describe 프로젝트 정보 조회
   */
  public async findByIds(projectIds: number[]): Promise<Project[]> {
    return await this.projectRepository.findByIds(projectIds);
  }

  public async findOneById(projectId: number): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { projectId, isDeleted: false },
    });
    if (!project) throw new NotFoundException('존재하지 않는 프로젝트입니다.');
    return project;
  }

  /**
   * 프로젝트 리스트 조회
   */
  public async findProjectListInternal(
    user: User,
  ): Promise<ProjectInternalResponseDto[]> {
    try {
      const projectMembers = await this.projectMemberRepository.find({
        where: { userId: user.userId as any, isDeleted: false },
        relations: ['projectId', 'userId', 'partId'],
      });

      if (projectMembers.length === 0)
        throw new NotFoundException('프로젝트가 없습니다.');

      return projectMembers.map((member) => {
        return {
          projectUid: member?.projectId?.projectUid,
          memberUid: member?.projectMemberUid,
          title: member?.projectId?.title,
          detail: member?.projectId?.detail,
          startDate: member?.projectId?.startDate,
          endDate: member?.projectId?.endDate,
          status: member?.projectId?.status,
          part: member?.partId?.part,
          role: member?.role,
          spot: member?.spot,
        };
      });
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '프로젝트 리스트 조회 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 프로젝트 정보 조회
   */
  public async findOneProjectInternal(
    user: User,
    dto: ProjectInternalRequestDto,
  ): Promise<ProjectInternalResponseDto> {
    try {
      const project = await this.projectRepository.findProjectByProjectUid(
        user.userId as any,
        dto.projectUid,
      );

      if (!project)
        throw new NotFoundException('존재하지 않는 프로젝트입니다.');

      return {
        projectUid: project?.projectUid,
        memberUid: project?.projectMembers[0]?.projectMemberUid,
        title: project?.title,
        detail: project?.detail,
        startDate: project?.startDate,
        endDate: project?.endDate,
        status: project?.status,
        part: project?.projectMembers[0]?.partId?.part,
        role: project?.projectMembers[0]?.role,
        spot: project?.projectMembers[0]?.spot,
      };
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '프로젝트 정보 조회 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 프로젝트 내 멤버 정보 조회
   */
  public async findMyProjectListInternal(projectUid: string) {
    const project = await this.projectRepository.findOne({
      where: { projectUid, isDeleted: false },
      relations: ['parts'],
    });

    const projectMember =
      await this.projectMemberRepository.findAllProjectMemberByProjectUid(
        project.projectId,
      );

    if (projectMember.length === 0)
      throw new NotFoundException('내 프로젝트가 없습니다.');

    return projectMember.map((member) => {
      return {
        projectMemberId: member?.projectMemberId,
        projectMemberUid: member?.projectMemberUid,
        projectMemberName: member?.userId.name,
        userId: member?.userId.userId,
        spot: member?.spot,
        role: member?.role,
        part: member?.partId?.part || null,
        colorCode: member?.colorCode,
      };
    });
  }

  /**
   * 프로젝트 멤버 리스트 조회
   */
  public async findProjectMemberListInternal(
    user: User,
    dto: ProjectMemberListInternalRequestDto,
  ): Promise<ProjectMemberListInternalResponseDto[]> {
    try {
      const projectMembers = await this.projectRepository.findProjectMemberList(
        dto.projectUid,
      );

      if (projectMembers.length === 0)
        throw new NotFoundException(
          '존재하지 않는 프로젝트 또는 멤버가 없습니다.',
        );
      // 모든 멤버 반환
      const allMembers: any[] = [];
      projectMembers.forEach((project) => {
        project.projectMembers
          .filter((pm) => !pm.isDeleted) // 삭제되지 않은 멤버만
          .forEach((pm) => {
            allMembers.push({
              projectMemberId: pm.projectMemberId,
              projectMemberUid: pm.projectMemberUid,
              memberUid: pm.projectMemberUid,
              projectMemberName: pm.userId?.name,
              name: pm.userId?.name,
              profileImage: pm.userId?.profileImage,
              partId: pm.partId?.partId,
              spot: pm.spot,
              role: pm.role,
              part: pm.partId?.part ?? null,
              colorCode: pm.colorCode,
            });
          });
      });

      if (allMembers.length === 0)
        throw new NotFoundException(
          '존재하지 않는 프로젝트 또는 멤버가 없습니다.',
        );

      return allMembers;
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '프로젝트 멤버 리스트 조회 중 오류가 발생했습니다.',
      );
    }
  }

  public async findProjectMemberListExternal(
    user: User,
    projectUid: string,
  ): Promise<ProjectMemberListInternalResponseDto[]> {
    try {
      const projectMembers = await this.projectRepository.findProjectMemberList(
        projectUid,
      );

      if (projectMembers.length === 0)
        throw new NotFoundException(
          '존재하지 않는 프로젝트 또는 멤버가 없습니다.',
        );
      // 모든 멤버 반환
      const allMembers: any[] = [];
      projectMembers.forEach((project) => {
        project.projectMembers
          .filter((pm) => !pm.isDeleted) // 삭제되지 않은 멤버만
          .forEach((pm) => {
            allMembers.push({
              projectMemberId: pm.projectMemberId,
              projectMemberUid: pm.projectMemberUid,
              memberUid: pm.projectMemberUid,
              projectMemberName: pm.userId?.name,
              name: pm.userId?.name,
              profileImage: pm.userId?.profileImage,
              partId: pm.partId?.partId,
              spot: pm.spot,
              role: pm.role,
              part: pm.partId?.part ?? null,
              colorCode: pm.colorCode,
            });
          });
      });

      if (allMembers.length === 0)
        throw new NotFoundException(
          '존재하지 않는 프로젝트 또는 멤버가 없습니다.',
        );

      return allMembers;
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '프로젝트 멤버 리스트 조회 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 프로젝트 멤버 수정
   */
  public async updateProjectMemberInternal(
    user: User,
    dto: ProjectMemberUpdateRequestDto,
  ): Promise<void> {
    const projectMember = await this.projectMemberRepository.findOne({
      where: { projectMemberId: dto.projectMemberId, isDeleted: false },
      relations: ['userId'],
    });

    if (!projectMember)
      throw new NotFoundException('존재하지 않는 프로젝트 멤버입니다.');

    projectMember.role = dto.role;
    projectMember.partId = await this.projectPartRepository.findOne({
      where: { part: dto.part, projectId: projectMember.projectId },
    });
    projectMember.colorCode = dto.colorCode;

    try {
      await this.projectMemberRepository.save(projectMember);
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '프로젝트 멤버 수정 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 프로젝트 멤버 삭제
   */
  public async softDeleteProjectMemberInternal(
    user: User,
    memberId: number,
  ): Promise<void> {
    const projectMember = await this.projectMemberRepository.findOne({
      where: { projectMemberId: memberId, isDeleted: false },
      relations: ['projectId', 'userId'],
    });

    if (!projectMember)
      throw new NotFoundException('존재하지 않는 프로젝트 멤버입니다.');

    if (
      projectMember.role === ProjectMemberRole.CREATER ||
      projectMember.role === ProjectMemberRole.LEADER
    )
      throw new ForbiddenException('리드멤버는 삭제할 수 없습니다.');

    projectMember.isDeleted = true;
    projectMember.deletedDate = new Date();

    await this.projectMemberRepository.softDelete({
      projectMemberId: memberId,
    });
  }

  /**
   * 프로젝트 멤버 추가
   */
  public async addProjectMemberInternal(
    user: User,
    projectUid: string,
    dto: ProjectMemberCreateRequestDto,
  ): Promise<void> {
    console.log(projectUid);

    const project = await this.projectRepository.findOne({
      where: { projectUid, isDeleted: false },
      relations: ['parts'],
    });

    const member = await this.userRepository.findOneByEmail(dto.email);

    if (!project) throw new NotFoundException('존재하지 않는 프로젝트입니다.');

    if (!member) throw new NotFoundException('존재하지 않는 사용자입니다.');

    if (
      await this.projectMemberRepository.existsByUserIdAndProjectUid(
        member.userId,
        project.projectId,
      )
    ) {
      throw new ForbiddenException('이미 프로젝트에 참여중입니다.');
    }

    const parts = await this.projectPartRepository.find({
      where: { projectId: Equal(project.projectId), isDeleted: false },
      relations: ['projectId'],
    });

    const creatorMember = this.projectMemberRepository.create({
      projectMemberUid: randomUUID(),
      userId: { userId: +member.userId },
      projectId: project,
      spot: ProjectMemberSpot.ENGINEER,
      role: ProjectMemberRole.MEMBER,
      partId: parts[0] ?? null,
    });

    await this.projectMemberRepository.save(creatorMember);
  }

  /**
   * 프로젝트 파트 리스트 조회
   */
  public async findProjectPartListInternal(
    user: User,
    dto: ProjectPartListInternalRequestDto,
  ): Promise<ProjectPartListInternalResponseDto[]> {
    try {
      const projectParts = await this.projectRepository.find({
        where: { projectUid: dto.projectUid, isDeleted: false },
        relations: ['parts'],
      });

      if (projectParts.length === 0)
        throw new NotFoundException('존재하지 않는 프로젝트 또는 파트입니다.');

      return projectParts.map((project) => {
        return {
          partId: project?.parts[0]?.partId,
          part: project?.parts[0]?.part,
          personnel: project?.parts[0]?.personnel,
        };
      });
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '프로젝트 파트 리스트 조회 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   *  프로젝트 멤버 여부, 역할 확인
   */
  public async findProjectMemberRoleInternal(
    user: User,
    dto: ProjectMemberRoleInternalRequestDto,
  ): Promise<ProjectMemberRoleInternalResponseDto> {
    try {
      const projectMember = await this.projectRepository.findOneWithMemberRole(
        user.userId as any,
        dto.projectUid,
        dto.memberUid,
      );

      if (!projectMember)
        throw new NotFoundException('존재하지 않는 프로젝트 또는 멤버입니다.');

      return {
        name: projectMember?.projectMembers[0]?.userId?.name,
        role: projectMember?.projectMembers[0]?.role,
        spot: projectMember?.projectMembers[0]?.spot,
      };
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '프로젝트 멤버 여부, 역할 확인 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 프로젝트 설정 정보 조회
   */
  public async findProjectSetting(
    user: User,
    projectId: number,
  ): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: {
        projectId,
        isDeleted: false,
      },
      relations: [
        'projectStacks.stackId',
        'projectTags',
        'parts',
        'competencies',
        'projectMembers.userId',
        'projectMembers.partId',
      ],
    });

    if (!project) throw new NotFoundException('프로젝트가 존재하지 않습니다.');

    const member = await this.projectMemberRepository.findOne({
      where: {
        projectId,
        userId: user.userId as any,
        isDeleted: false,
      }
    });

    if (member.role === ProjectMemberRole.MEMBER) {
      throw new ForbiddenException('프로젝트 설정을 확인할 권한이 없습니다.');
    }

    return project;
  }

  /**
   * 프로젝트 설정 정보 조회 (내부용)
   */
  public async findProjectSettingInternal(
    user: User,
    projectId: number,
  ): Promise<ProjectResponseDto> {
    const project = await this.projectRepository.findOne({
      where: {
        projectId,
        isDeleted: false,
      },
      relations: [
        'projectStacks.stackId',
        'projectTags',
        'parts',
        'competencies',
        'projectMembers.userId',
        'projectMembers.partId',
      ],
    });

    if (!project) throw new NotFoundException('프로젝트가 존재하지 않습니다.');

    const member = await this.projectMemberRepository.findOne({
      where: {
        projectId,
        userId: user.userId as any,
        isDeleted: false,
      }
    });

    if (member.role === ProjectMemberRole.MEMBER) {
      throw new ForbiddenException('프로젝트 설정을 확인할 권한이 없습니다.');
    }

    const parts = await this.projectPartRepository.find({
      where: { projectId: Equal(projectId), isDeleted: false },
    });

    return {
      id: projectId,
      name: project.title,
      description: project.detail,
      startDate: project.startDate,
      endDate: project.endDate,
      status: project.status,
      parts: parts.map((part) => ({
        id: part.partId,
        name: part.part,
      })),
      createdDate: project.createdDate,
      modifiedDate: project.modifiedDate,
    };
  }

  /**
   * 프로젝트 상태 변경
   */
  @Transactional()
  public async updateProjectStatusInternal(
    user: User,
    projectId: number,
    status: ProjectStatus,
  ): Promise<void> {
    const project = await this.projectRepository.findOne({
      where: { projectId, isDeleted: false },
      relations: [
        'projectMembers',
        'projectMembers.userId',
        'projectMembers.partId',
        'projectStacks',
        'projectStacks.stackId',
      ],
    });

    if (!project) throw new NotFoundException('프로젝트가 존재하지 않습니다.');

    const member = await this.projectMemberRepository.findOne({
      where: {
        projectId,
        userId: user.userId as any,
        isDeleted: false,
      }
    });

    if (member.role === ProjectMemberRole.MEMBER) {
      throw new ForbiddenException('프로젝트 설정을 수정할 권한이 없습니다.');
    }

    if (project.status === ProjectStatus.TEMP)
      throw new ForbiddenException(
        '임시 프로젝트는 상태를 변경할 수 없습니다.',
      );

    const previousStatus = project.status;
    project.status = status;
    await this.projectRepository.save(project);

    // 프로젝트가 END 상태로 변경될 때 엔지니어 포트폴리오에 자동 등록
    if (status === ProjectStatus.END && previousStatus !== ProjectStatus.END) {
      await this.createPortfoliosForEngineers(project);
    }
  }

  /**
   * 프로젝트 종료 시 엔지니어 포트폴리오에 자동 등록
   *
   * @description
   * 프로젝트가 END 상태로 변경될 때 프로젝트에 참여한 모든 엔지니어 멤버의 포트폴리오에
   * 프로젝트 정보를 자동으로 등록
   *
   * 처리 흐름:
   * 1. 프로젝트 멤버 중 삭제되지 않은 멤버 필터링
   * 2. 멤버가 없으면 로그만 남기고 종료
   * 3. 프로젝트 정보를 포트폴리오 DTO로 변환 (스택 검증 포함)
   * 4. 각 멤버별로 포트폴리오 생성 (개별 실패는 로그만 남기고 계속 진행)
   *
   * @param project - 포트폴리오에 등록할 프로젝트 정보
   * @throws {BadRequestException} 프로젝트에 스택이 없는 경우
   */
  private async createPortfoliosForEngineers(project: Project): Promise<void> {
    // 엔지니어 멤버 필터링
    const engineerMembers = project.projectMembers.filter(
      (member) => !member.isDeleted && member.userId,
    );

    if (engineerMembers.length === 0) {
      this.logger.log(
        `프로젝트 ${project.projectId}에 엔지니어 멤버가 없어 포트폴리오를 생성하지 않습니다.`,
      );
      return;
    }

    // 프로젝트 정보를 포트폴리오 DTO로 변환
    // 스택이 없으면 BadRequestException 발생
    const portfolioDto = await this.convertProjectToPortfolioDto(project);

    // 각 엔지니어의 포트폴리오에 추가, 개별 실패가 전체를 막지 않도록 처리
    const portfolioCreationResults = await Promise.allSettled(
      engineerMembers.map(async (member) => {
        // 멤버의 포지션 정보 추가 (파트가 있으면 파트명, 없으면 '엔지니어')
        const positions = member.partId ? [member.partId.part] : ['엔지니어'];

        const portfolioDtoWithPosition: RequestPortfolioSaveDto = {
          ...portfolioDto,
          positions,
        };

        await this.portfolioService.save(
          member.userId,
          portfolioDtoWithPosition,
        );

        return {
          userId: member.userId.userId,
          userUid: member.userId.userUid,
          memberName: member.userId.name,
        };
      }),
    );

    // 결과 로깅
    portfolioCreationResults.forEach((result, index) => {
      const member = engineerMembers[index];
      if (result.status === 'fulfilled') {
        this.logger.log(
          `포트폴리오 생성 완료: 유저 ID: ${result.value.userId} (${result.value.memberName}), 프로젝트 ${project.title}`,
        );
      } else {
        this.logger.error(
          `포트폴리오 생성 실패: 유저 ID: ${member.userId.userId} (${member.userId.name}), 프로젝트 ${project.title}`,
          result.reason?.stack || result.reason,
        );
      }
    });

    // 성공한 포트폴리오 개수 확인
    const successCount = portfolioCreationResults.filter(
      (result) => result.status === 'fulfilled',
    ).length;

    if (successCount === 0) {
      this.logger.warn(
        `프로젝트 ${project.title}의 모든 엔지니어 포트폴리오 생성이 실패했습니다.`,
      );
    } else if (successCount < engineerMembers.length) {
      this.logger.warn(
        `프로젝트 ${project.title}의 엔지니어 포트폴리오 생성: ${successCount}/${engineerMembers.length} 성공`,
      );
    }
  }

  /**
   * 프로젝트 정보를 포트폴리오 DTO로 변환
   */
  private async convertProjectToPortfolioDto(
    project: Project,
  ): Promise<RequestPortfolioSaveDto> {
    // 날짜 포맷팅 (YYYY-MM)
    const formatDateToYYYYMM = (date: Date | null | undefined): string => {
      if (!date) {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
          2,
          '0',
        )}`;
      }
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
        2,
        '0',
      )}`;
    };

    // 프로젝트 제목이 10자를 초과하면 자름
    const portfolioTitle =
      project.title.length > 10
        ? project.title.substring(0, 10)
        : project.title;

    // 프로젝트 스택 정보 변환
    const stacks: RequestPortfolioStackSaveDto[] = project.projectStacks
      .filter((ps) => !ps.isDeleted && ps.stackId)
      .map((ps) => ({
        stackId: ps.stackId.stackId,
        stack: ps.stackId.stack,
      }));

    // 멤버 수 계산
    const memberCount = project.projectMembers.filter(
      (m) => !m.isDeleted,
    ).length;

    return {
      portfolioTitle,
      personnal: memberCount,
      startPeriod: formatDateToYYYYMM(project.startDate),
      endPeriod: formatDateToYYYYMM(project.endDate),
      description: project.detail,
      deployment: '프로젝트 완료',
      performance: '',
      positions: ['엔지니어'], // 멤버별로 덮어씌워짐
      stacks: stacks.length > 0 ? stacks : undefined, // 스택이 없으면 undefined
      urls: [],
      portfolioImages: [],
    };
  }

  /**
   * 프로젝트 수정
   */
  public async updateProjectSettingInternal(
    user: User,
    projectId: number,
    dto: ProjectSettingUpdateDto,
  ): Promise<void> {
    const project = await this.projectRepository.findOne({
      where: { projectId, userId: user.userId as any, isDeleted: false },
      relations: ['projectStacks', 'projectTags', 'parts'],
    });

    if (!project) throw new NotFoundException('프로젝트가 존재하지 않습니다.');

    if (dto.title) project.title = dto.title;
    if (dto.detail) project.detail = dto.detail;
    if (dto.endDate) project.endDate = dto.endDate;

    await this.projectRepository.save(project);
  }

  /**
   * 프로젝트 작업 파트 삭제
   */
  public async deleteProjectPartInternal(
    user: User,
    partId: number,
  ): Promise<void> {
    const part = await this.projectPartRepository.findOne({
      where: { partId, isDeleted: false },
      relations: ['projectId', 'projectId.userId', 'projectMembers'],
    });

    if (part.projectMembers.length > 0) {
      throw new ForbiddenException(
        '“해당 직책에 해당하는 유저가 있어 파트 삭제가 불가능합니다.”',
      );
    }

    if (!part)
      throw new NotFoundException('존재하지 않는 프로젝트 파트입니다.');

    part.isDeleted = true;
    part.deletedDate = new Date();

    await this.projectPartRepository.save(part);
  }

  /**
   * 프로젝트 작업 파트 생성
   */
  public async createProjectPartInternal(
    user: User,
    projectId: number,
    partName: string,
  ): Promise<void> {
    const project = await this.projectRepository.findOne({
      where: { projectId: projectId, isDeleted: false },
      relations: ['userId'],
    });

    if (!project) throw new NotFoundException('존재하지 않는 프로젝트입니다.');

    const part = this.projectPartRepository.create({
      part: partName,
      projectId: project,
    });

    await this.projectPartRepository.save(part);
  }

  public async findInProgressProjectListInternal(): Promise<Project[]> {
    const projects = await this.projectRepository.find({
      where: { isDeleted: false, status: ProjectStatus.PROGRESS },
    });

    return projects;
  }

  /**
   * 프로젝트 체류시간 생성
   */
  public async saveProjectStayTime(
    user: User,
    dto: RequestProjectStayTimeSaveDto,
  ): Promise<ProjectStayTimeDto> {
    // 프로젝트 존재 여부 확인
    const project = await this.projectRepository.findOne({
      where: {
        projectUid: dto.projectUid,
        isDeleted: false,
      },
    });

    if (!project) {
      throw new NotFoundException('존재하지 않는 프로젝트입니다.');
    }

    // 프로젝트 체류시간 저장
    const projectStayTime = this.projectStayTimeRepository.create({
      projectUid: dto.projectUid,
      stayTime: dto.stayTime,
      swipedSimpleToDetail: dto.swipedSimpleToDetail,
      project: project,
      user: { userId: +user.userId },
    });

    const savedProjectStayTime = await this.projectStayTimeRepository.save(
      projectStayTime,
    );

    return {
      projectStayTimeId: savedProjectStayTime.projectStayTimeId,
      projectId: savedProjectStayTime.project.projectId,
      projectUid: savedProjectStayTime.projectUid,
      stayTime: Number(savedProjectStayTime.stayTime),
      swipedSimpleToDetail: Boolean(savedProjectStayTime.swipedSimpleToDetail),
    };
  }

  /**
   * 프로젝트 체류시간 리스트 조회
   */
  public async findListStayTime(user: User): Promise<ProjectStayTimeListDto[]> {
    // 모든 사용자의 프로젝트 체류시간 조회
    const stayTimeList = await this.projectStayTimeRepository.find({
      where: {
        isDeleted: false,
      },
      relations: ['project', 'user'],
      order: { createdDate: 'DESC' },
    });

    return stayTimeList
      .filter((stayTime) => stayTime.project && stayTime.user)
      .map((stayTime) => ({
        projectStayTimeId: stayTime.projectStayTimeId,
        projectId: stayTime.project.projectId,
        projectUid: stayTime.projectUid,
        userId: stayTime.user.userId,
        userUid: stayTime.user.userUid,
        stayTime: Number(stayTime.stayTime),
        swipedSimpleToDetail: Boolean(stayTime.swipedSimpleToDetail),
      }));
  }
}
