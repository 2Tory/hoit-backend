// ** Nest Imports
import { ForbiddenException, Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import EngineerProposalRepository from '../repository/engineer-proposal.repository';
import EngineerSupportRepository from '../repository/engineer-support.repository';
import ProjectRepository from '../../project/repository/project.repository';

// ** Utils Imports

// ** Dto Imports
import {
  BadRequestException,
  NotFoundException,
  ProposalStatus,
  RequestSaveProposalDto,
  RequestSaveSupportDto,
  RequestUpdateProposalDto,
  SupportRole,
  SupportStatus,
  User,
} from 'common-nestjs';

@Injectable()
export default class EngineerService {
  constructor(
    private readonly engineerProposalRepository: EngineerProposalRepository,
    private readonly engineerSupportRepository: EngineerSupportRepository,
    private readonly projectRepository: ProjectRepository,
  ) {}

  private logger = new Logger(EngineerService.name);

  /**
   * 프로젝트 참여 제안 요청
   */
  public async saveProposal(user: User, dto: RequestSaveProposalDto) {
    const project = await this.projectRepository.findOne({
      where: {
        projectId: dto.projectId,
      },
      relations: ['parts'],
    });

    if (!project) throw new NotFoundException('프로젝트를 찾을 수 없습니다.');

    if (project.recruitmentPeriod < new Date()) {
      throw new BadRequestException('해당 프로젝트는 모집이 마감되었습니다.');
    }

    const validPart = new Map(project.parts.map((p) => [p.partId, p.part]));
    const invalid = dto.partIds.filter((id) => !validPart.has(id));
    if (invalid.length > 0) {
      throw new BadRequestException(`잘못된 포지션 ID: ${invalid.join(', ')}`);
    }

    const parts = [];

    for (const partId of dto.partIds) {
      const partName = validPart.get(partId);

      const existing = await this.engineerProposalRepository.findOne({
        where: {
          userId: dto.engineerId as any,
          projectId: dto.projectId as any,
          partId: partId as any,
        },
      });

      if (existing) {
        const status =
          existing.proposalStatus === ProposalStatus.ACCEPTED
            ? ProposalStatus.ACCEPTED
            : existing.proposalStatus;
        parts.push({ partId, part: partName, status });
        continue;
      }

      const proposal = this.engineerProposalRepository.create({
        userId: { userId: dto.engineerId },
        projectId: { projectId: dto.projectId },
        partId: { partId },
        proposalStatus: ProposalStatus.PROPOSED,
      });

      await this.engineerProposalRepository.save(proposal);
      parts.push({ partId, part: partName, status: ProposalStatus.PROPOSED });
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

    const makerStatuses = [ProposalStatus.CANCELLED, ProposalStatus.APPROVED];

    const engineerStatuses = [ProposalStatus.ACCEPTED, ProposalStatus.REJECTED];

    if (makerStatuses.includes(dto.proposalStatus) && !isMaker) {
      throw new ForbiddenException('해당 상태로 변경할 권한이 없습니다.');
    }

    if (engineerStatuses.includes(dto.proposalStatus) && !isEngineer) {
      throw new ForbiddenException('해당 상태로 변경할 권한이 없습니다.');
    }

    proposal.proposalStatus = dto.proposalStatus;
    await this.engineerProposalRepository.save(proposal);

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
          userId: dto.engineerId as any,
          projectId: dto.projectId as any,
          partId: partId as any,
        },
      });

      if (existing) {
        parts.push({
          partId,
          part: partName,
          status: existing.status,
          message: '이미 지원한 파트',
        });
        continue;
      }

      const support = this.engineerSupportRepository.create({
        userId: { userId: dto.engineerId },
        projectId: { projectId: dto.projectId },
        partId: { partId },
        status: SupportStatus.REQUEST,
      });

      await this.engineerSupportRepository.save(support);
      parts.push({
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
      throw new BadRequestException(`잘못된 포지션 ID: ${invalid.join(', ')}`);
    }

    return { validPart };
  }
}
