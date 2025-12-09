// ** Nest Imports
import { ForbiddenException, Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import EngineerProposalRepository from '../repository/engineer-proposal.repository';
import EngineerSupportRepository from '../repository/engineer-support.repository';
import ProjectRepository from '../../project/repository/project.repository';
import UserRepository from '../../user/repository/user.repository';
import ProjectMemberRepository from '../../project/repository/project-member.repository';

// ** Utils Imports

// ** Dto Imports
import {
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
  NotFoundException,
  ProjectEducation,
  ProjectMemberRole,
  ProjectMemberSpot,
  ProposalStatus,
  RequestSaveProposalDto,
  RequestSaveSupportDto,
  RequestUpdateProposalDto,
  RequestUpdateSupportDto,
  SupportRole,
  SupportStatus,
  User,
} from 'common-nestjs';
import Career from '../../profile/domain/career.entity';
import { Transactional } from 'typeorm-transactional';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export default class EngineerService {
  constructor(
    private readonly engineerProposalRepository: EngineerProposalRepository,
    private readonly engineerSupportRepository: EngineerSupportRepository,
    private readonly projectRepository: ProjectRepository,
    private readonly projectMemberRepository: ProjectMemberRepository,
    private readonly userRepository: UserRepository,
  ) {}

  private logger = new Logger(EngineerService.name);

  /**
   * 매칭 프로젝트 리스트 조회
   */
  public async findAll(
    user: User,
    career?: string,
    stack?: string,
  ): Promise<any> {
    const stacks = stack
      ? (Array.isArray(stack) ? stack : [stack]).filter(Boolean)
      : [];
    const careers = career
      ? (Array.isArray(career) ? career : [career]).filter(Boolean)
      : [];
    const projects = await this.projectRepository.findMatchingProjectLists(
      +user.userId,
    );

    const results = projects.map((project) => {
      const requiredStacks = project.projectStacks.map((s) => s.stackId.stack);
      const requiredEducation = project.education;

      const filterPerson = (profile) => {
        if (!profile) return false;

        const personStacks =
          profile.profileStacks?.map((s) =>
            s?.stack?.stack?.toLowerCase().trim(),
          ) ?? [];

        // 스택 필터링
        const stackPass = !stacks.length
          ? true
          : stacks.every((required) => {
              const requiredStack = required.toLowerCase().trim();
              // 포함 관계 확인 (대소문자 구분 없음)
              return personStacks.some((personStack) => {
                const normalizedPersonStack = personStack.toLowerCase().trim();
                return (
                  normalizedPersonStack === requiredStack ||
                  normalizedPersonStack.includes(requiredStack) ||
                  requiredStack.includes(normalizedPersonStack)
                );
              });
            });

        // 경력 필터링
        const actualCareerYears = this.calculateActualCareerYears(
          profile.careers,
        );
        const careerPass = !careers.length
          ? true
          : careers.some((filterCareer) => {
              // 필터 조건과 실제 경력 비교
              return this.isCareerYearsMatch(actualCareerYears, filterCareer);
            });

        return stackPass && careerPass;
      };

      const getPositions = (profile) =>
        profile?.profilePositions?.map((p) => p.position) ?? [];

      const activeMemberUserIds = new Set(
        (project.projectMembers ?? [])
          .filter((m) => !m.isDeleted)
          .map((m) => m.userId.userId),
      );

      const proposals = project.engineerProposals
        .filter((p) => p.proposalStatus !== ProposalStatus.APPROVED)
        .filter((p) => !activeMemberUserIds.has(p.userId.userId))
        .filter((p) => filterPerson(p.userId.profileId))
        .map((p) => ({
          engineerProposal: p.engineerProposalId,
          name: p.userId.name,
          profileId: p.userId.profileId?.profileId,
          part: p.partId.part,
          positions: getPositions(p.userId.profileId),
          stack: p.userId.profileId?.profileStacks,
          profileTitle: p.userId.profileId?.profileTitle,
          detail: p.userId.profileId?.detail,
          profileImage: p.userId.profileId?.profileImage ?? null,
          status: p.proposalStatus,
        }));

      const supports = project.engineerSupports
        .filter(
          (s) =>
            s.support !== SupportRole.CONFIRM &&
            s.status !== SupportStatus.APPROVE,
        )
        .filter((s) => !activeMemberUserIds.has(s.userId.userId))
        .filter((s) => filterPerson(s.userId.profileId))
        .map((s) => ({
          engineerSupportId: s.engineerSupportId,
          name: s.userId.name,
          profileId: s.userId.profileId?.profileId,
          part: s.partId.part,
          position: getPositions(s.userId.profileId),
          stack: s.userId.profileId?.profileStacks,
          profileTitle: s.userId.profileId?.profileTitle,
          detail: s.userId.profileId?.detail,
          profileImage: s.userId.profileId?.profileImage ?? null,
          status: s.status,
        }));

      const members = project.projectMembers
        .filter((m) => !m.isDeleted && m.spot === ProjectMemberSpot.ENGINEER)
        .filter((m) => m.userId.userId !== +user.userId)
        .map((m) => ({
          name: m.userId.name,
          profileId: m.userId.profileId?.profileId,
          part: m.partId.part,
          profileTitle: m.userId.profileId?.profileTitle,
          detail: m.userId.profileId?.detail,
          profileImage: m.userId.profileId?.profileImage ?? null,
        }));

      return {
        projectId: project.projectId,
        stacks: requiredStacks,
        education: requiredEducation,
        proposals,
        supports,
        members,
      };
    });
    return results;
  }

  /**
   * 프로젝트 참여 제안
   */
  public async saveProposal(user: User, dto: RequestSaveProposalDto) {
    const engineer = await this.userRepository.findOne({
      where: {
        userId: dto.engineerId,
      },
    });

    if (!engineer) {
      throw new NotFoundException('해당 엔지니어 정보를 찾을 수 없습니다.');
    }

    const project = await this.validateProjectAndParts(
      dto.projectId,
      dto.partIds,
    );

    const parts = [];

    for (const partId of dto.partIds) {
      const partName = project.validPart.get(partId);

      const existing = await this.engineerProposalRepository.findOne({
        where: {
          userId: dto.engineerId as any,
          projectId: dto.projectId as any,
          partId: partId as any,
        },
      });

      if (existing) {
        parts.push({
          engineerProposalId: existing.engineerProposalId,
          partId,
          part: partName,
          status: existing.proposalStatus,
          message: '이미 제안한 파트',
        });
        continue;
      }

      const proposal = this.engineerProposalRepository.create({
        userId: { userId: dto.engineerId },
        projectId: { projectId: dto.projectId },
        partId: { partId },
        proposalStatus: ProposalStatus.PROPOSED,
      });

      await this.engineerProposalRepository.save(proposal);
      parts.push({
        engineerProposalId: proposal.engineerProposalId,
        partId,
        part: partName,
        status: ProposalStatus.PROPOSED,
        message: '제안 완료',
      });
    }

    return {
      projectId: dto.projectId,
      parts,
    };
  }

  /**
   * 프로젝트 참여 제안 상태 변경
   */
  public async updateProposal(user: User, dto: RequestUpdateProposalDto) {
    const proposal = await this.engineerProposalRepository.findOne({
      where: {
        engineerProposalId: dto.engineerProposalId,
      },
      relations: ['userId', 'projectId', 'projectId.userId', 'partId'],
    });

    if (!proposal) {
      throw new NotFoundException('해당 제안을 찾을 수 없습니다.');
    }
    if (dto.proposalStatus === ProposalStatus.PROPOSED) {
      throw new BadRequestException(
        '제안 상태(PROPOSED)로 변경할 수 없습니다.',
      );
    }

    const isMaker = proposal.projectId.userId.userId === +user.userId;
    const isEngineer = proposal.userId.userId === +user.userId;

    const makerStatuses = [
      ProposalStatus.CANCELLED,
      ProposalStatus.APPROVED,
      ProposalStatus.REJECTED,
    ];

    const engineerStatuses = [ProposalStatus.ACCEPTED, ProposalStatus.REJECTED];

    const canMaker = isMaker && makerStatuses.includes(dto.proposalStatus);
    const canEngineer =
      isEngineer && engineerStatuses.includes(dto.proposalStatus);

    if (!canMaker && !canEngineer) {
      throw new BadRequestException('해당 상태로 변경할 권한이 없습니다.');
    }

    // 승인 시도 전에 파트 정원 체크
    if (dto.proposalStatus === ProposalStatus.APPROVED) {
      const personnel = proposal.partId?.personnel;
      if (personnel == null) {
        throw new BadRequestException('파트 정보가 올바르지 않습니다.');
      }

      const confirmedCount = await this.projectMemberRepository.count({
        where: {
          projectId: proposal.projectId.projectId as any,
          partId: proposal.partId.partId as any,
          spot: ProjectMemberSpot.ENGINEER,
          role: ProjectMemberRole.MEMBER,
          isDeleted: false,
        },
      });

      if (confirmedCount >= personnel) {
        throw new ConflictException('해당 파트 정원이 이미 가득 찼습니다.');
      }
    }

    proposal.proposalStatus = dto.proposalStatus;
    await this.engineerProposalRepository.save(proposal);

    if (dto.proposalStatus === ProposalStatus.APPROVED) {
      const exists = await this.projectMemberRepository.findOne({
        where: {
          userId: proposal.userId.userId as any,
          projectId: proposal.projectId.projectId as any,
          partId: proposal.partId.partId as any,
        },
      });

      if (!exists) {
        const member = this.projectMemberRepository.create({
          projectMemberUid: uuidv4(),
          userId: proposal.userId,
          projectId: proposal.projectId,
          partId: proposal.partId,
          spot: ProjectMemberSpot.ENGINEER,
          role: ProjectMemberRole.MEMBER,
          colorCode: 'ffffff',
        });

        await this.projectMemberRepository.save(member);
      }
    }

    return {
      engineerProposalId: proposal.engineerProposalId,
      partId: proposal.partId.partId,
      part: proposal.partId.part,
      status: proposal.proposalStatus,
    };
  }

  /**
   * 프로젝트 참여 지원 요청
   */
  public async saveSupport(user: User, dto: RequestSaveSupportDto) {
    const project = await this.validateProjectAndParts(
      dto.projectId,
      dto.partIds,
    );
    const parts = [];

    for (const partId of dto.partIds) {
      const partName = project.validPart.get(partId);

      const existing = await this.engineerSupportRepository.findOne({
        where: {
          userId: user.userId as any,
          projectId: dto.projectId as any,
          partId: partId as any,
        },
      });

      if (existing) {
        parts.push({
          engineerSupportId: existing.engineerSupportId,
          partId,
          part: partName,
          status: existing.status,
          message: '이미 지원한 파트',
        });
        continue;
      }

      const support = this.engineerSupportRepository.create({
        userId: user.userId as any,
        projectId: { projectId: dto.projectId },
        partId: { partId },
        status: SupportStatus.REQUEST,
      });

      await this.engineerSupportRepository.save(support);
      parts.push({
        engineerSupportId: support.engineerSupportId,
        partId,
        part: partName,
        status: SupportStatus.REQUEST,
        message: '지원 완료',
      });
    }

    return {
      projectId: dto.projectId,
      parts,
    };
  }

  /**
   * 프로젝트 참여 지원 상태 변경
   */
  public async updateSupport(user: User, dto: RequestUpdateSupportDto) {
    const support = await this.engineerSupportRepository.findOne({
      where: { engineerSupportId: dto.engineerSupportId },
      relations: ['userId', 'projectId', 'projectId.userId', 'partId'],
    });

    if (!support) {
      throw new NotFoundException('해당 지원 정보를 찾을 수 없습니다.');
    }

    const isMaker = support.projectId.userId.userId === +user.userId;

    if (![SupportStatus.REJECT, SupportStatus.APPROVE].includes(dto.status)) {
      throw new BadRequestException('유효하지 않은 상태입니다.');
    }

    if (!isMaker) {
      throw new BadRequestException('해당 상태로 변경할 권한이 없습니다.');
    }

    // 승인 시도 전에 파트 정원 체크
    if (dto.status === SupportStatus.APPROVE) {
      const personnel = support.partId?.personnel;
      if (personnel == null) {
        throw new BadRequestException('파트 정보가 올바르지 않습니다.');
      }

      const confirmedCount = await this.projectMemberRepository.count({
        where: {
          projectId: support.projectId.projectId as any,
          partId: support.partId.partId as any,
          spot: ProjectMemberSpot.ENGINEER,
          role: ProjectMemberRole.MEMBER,
          isDeleted: false,
        },
      });

      if (confirmedCount >= personnel) {
        throw new ConflictException('해당 파트 정원이 이미 가득 찼습니다.');
      }
    }

    support.status = dto.status;

    if (dto.status === SupportStatus.APPROVE) {
      support.support = SupportRole.CONFIRM;

      const exists = await this.projectMemberRepository.findOne({
        where: {
          userId: support.userId.userId as any,
          projectId: support.projectId.projectId as any,
          partId: support.partId.partId as any,
        },
      });

      if (!exists) {
        const member = this.projectMemberRepository.create({
          projectMemberUid: uuidv4(),
          userId: support.userId,
          projectId: support.projectId,
          partId: support.partId,
          spot: ProjectMemberSpot.ENGINEER,
          role: ProjectMemberRole.MEMBER,
          colorCode: 'ffffff',
        });

        await this.projectMemberRepository.save(member);
      }
    }

    await this.engineerSupportRepository.save(support);

    return {
      engineerSupportId: support.engineerSupportId,
      partId: support.partId.partId,
      part: support.partId.part,
      status: support.status,
      support: support.support,
    };
  }

  /**
   * 본인이 지원한 정보 제거
   * @description 본인이 지원한 정보
   * @param userId
   */
  @Transactional()
  public async softDeleteSupport(userId: number): Promise<void> {
    try {
      await this.engineerSupportRepository.softDeleteWithUpdate(userId);
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '엔지니어가 지원한 정보 제거 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * 프로젝트 제안 및 참여 요청 여부 확인
   */
  public async hasSupportOrProposal(
    userId: number,
    projectId: number,
  ): Promise<void> {
    const support =
      await this.engineerSupportRepository.findOneByUserAndProject(
        userId,
        projectId,
      );
    const proposal =
      await this.engineerProposalRepository.findOneByUserAndProject(
        userId,
        projectId,
      );

    if (!support && !proposal) {
      throw new BadRequestException(
        '해당 프로젝트에 대한 제안 또는 참여 요청이 존재하지 않습니다.',
      );
    }
  }

  private async validateProjectAndParts(projectId: number, partIds: number[]) {
    const project = await this.projectRepository.findOne({
      where: {
        projectId,
      },
      relations: ['parts'],
    });

    if (!project) throw new NotFoundException('프로젝트를 찾을 수 없습니다.');

    if (project.recruitmentPeriod < new Date()) {
      throw new BadRequestException('해당 프로젝트는 모집이 마감되었습니다.');
    }

    const validPart = new Map(project.parts.map((p) => [p.partId, p.part]));
    const invalid = partIds.filter((id) => !validPart.has(id));
    if (invalid.length > 0) {
      throw new BadRequestException(`잘못된 파트 ID: ${invalid.join(', ')}`);
    }

    return { validPart };
  }

  /**
   * 커리어 목록을 기반으로 경력 수준(무관 ~ 10년 이상) 계산
   */
  resolveMaxCareerFromEntity(careers: Career[]): ProjectEducation {
    const order: ProjectEducation[] = [
      ProjectEducation.IRRELEVANT,
      ProjectEducation.YEAR_1,
      ProjectEducation.YEAR_3,
      ProjectEducation.YEAR_5,
      ProjectEducation.YEAR_10,
    ];

    if (!careers || careers.length === 0) {
      return ProjectEducation.IRRELEVANT;
    }

    const totalMonths = careers.reduce((sum, c) => {
      if (!c || !c.startCareer) return sum;
      const start = new Date(c.startCareer + '-01');
      const end = c.endCareer ? new Date(c.endCareer + '-01') : new Date();
      const months =
        (end.getFullYear() - start.getFullYear()) * 12 +
        (end.getMonth() - start.getMonth());
      return sum + Math.max(months, 0);
    }, 0);

    const years = totalMonths / 12;

    if (years >= 10) return ProjectEducation.YEAR_10;
    if (years >= 5) return ProjectEducation.YEAR_5;
    if (years >= 3) return ProjectEducation.YEAR_3;
    if (years >= 1) return ProjectEducation.YEAR_1;
    return ProjectEducation.IRRELEVANT;
  }

  /**
   * 사용자의 실제 경력이 프로젝트 요구 경력 및 필터 기준을 모두 만족하는지 검증
   */
  private isCareerQualified(
    required: ProjectEducation,
    actual: ProjectEducation,
    filter: ProjectEducation,
  ): boolean {
    const order = Object.values(ProjectEducation);
    return (
      order.indexOf(actual) >= order.indexOf(required) &&
      order.indexOf(actual) === order.indexOf(filter)
    );
  }

  /**
   * 실제 경력 연수 계산
   */
  private calculateActualCareerYears(careers: Career[]): number {
    if (!careers || careers.length === 0) return 0;

    const totalMonths = careers.reduce((sum, c) => {
      if (!c || !c.startCareer) return sum;
      const start = new Date(c.startCareer + '-01');
      const end = c.endCareer ? new Date(c.endCareer + '-01') : new Date();
      const months =
        (end.getFullYear() - start.getFullYear()) * 12 +
        (end.getMonth() - start.getMonth());
      return sum + Math.max(months, 0);
    }, 0);

    return Math.floor(totalMonths / 12);
  }

  /**
   * 경력 연수와 필터 조건 매칭 확인
   */
  private isCareerYearsMatch(
    actualYears: number,
    filterCareer: string,
  ): boolean {
    // "전체" 필터인 경우 모든 경력 허용
    if (filterCareer === '전체' || filterCareer === '무관') {
      return true;
    }

    // 필터 조건 파싱
    if (filterCareer === '10년 이상') {
      return actualYears >= 10;
    }

    const match = filterCareer.match(/(\d+)년/);
    if (match) {
      const requiredYears = parseInt(match[1]);
      return actualYears >= requiredYears;
    }

    return false;
  }
}
