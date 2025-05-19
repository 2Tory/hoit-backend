// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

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
}
