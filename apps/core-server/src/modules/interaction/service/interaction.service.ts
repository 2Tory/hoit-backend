import { Equal } from 'typeorm';
// ** Nest Imports
import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import BlockRepository from '../repository/block.repository';
import LikeRepository from '../repository/like.repository';
import ReportRepository from '../repository/report.repository';
import ShareRepository from '../repository/share.repository';
import ProjectRepository from '../../project/repository/project.repository';
import ProfileRepository from '../../profile/repository/profile.repository';

// ** Utils Imports

// ** Dto Imports
import {
  ConflictException,
  NotFoundException,
  LikeProjectDto,
  RequestProfileBlockDto,
  RequestProfileLikeDto,
  RequestProfileReportDto,
  RequestProjectBlockDto,
  RequestProjectLikeDto,
  RequestProjectReportDto,
  TargetType,
  User,
} from 'common-nestjs';
import ProjectService from '../../project/service/project.service';
import { InteractionResponseMapper } from '../mapper/interaction.response.mapper';

@Injectable()
export default class InteractionService {
  constructor(
    private readonly blockRepository: BlockRepository,
    private readonly likeRepository: LikeRepository,
    private readonly reportRepository: ReportRepository,
    private readonly shareRepository: ShareRepository,
    private readonly projectRepository: ProjectRepository,
    private readonly profileRepository: ProfileRepository,
    @Inject(forwardRef(() => ProjectService))
    private readonly projectService: ProjectService,
  ) {}

  private logger = new Logger(InteractionService.name);

  private mapper = new InteractionResponseMapper()

  /**
   * Engineer 프로필 관심 등록
   */
  public async saveLikeProfile(user: User, dto: RequestProfileLikeDto) {
    const profile = await this.profileRepository.findOne({
      where: {
        profileId: dto.profileId,
        isDeleted: false,
      },
    });

    if (!profile) {
      throw new NotFoundException('존재하지 않는 프로필입니다.');
    }

    const blocked = await this.blockRepository.findOne({
      where: {
        userId: +user.userId as any,
        targetType: TargetType.PROFILE,
        targetId: dto.profileId,
        isDeleted: false,
      },
    });

    if (blocked) {
      throw new ConflictException(
        '해당 프로필은 차단되어 있어 관심 등록할 수 없습니다.',
      );
    }

    const existing = await this.likeRepository.findOne({
      where: {
        userId: +user.userId as any,
        targetType: TargetType.PROFILE,
        targetId: dto.profileId,
      },
    });

    if (existing) {
      return { liked: true, profileId: dto.profileId };
    }

    const softDeleted = await this.likeRepository.findOne({
      where: {
        userId: +user.userId as any,
        targetType: TargetType.PROFILE,
        targetId: dto.profileId,
        isDeleted: true,
      },
      withDeleted: true,
    });

    if (softDeleted) {
      softDeleted.isDeleted = false;
      softDeleted.deletedDate = null;
      await this.likeRepository.save(softDeleted);
      return { liked: true, profileId: dto.profileId };
    }

    const newLike = this.likeRepository.create({
      userId: +user.userId as any,
      targetType: TargetType.PROFILE,
      targetId: dto.profileId,
    });

    await this.likeRepository.save(newLike);
    return { liked: true, profileId: dto.profileId };
  }

  /**
   * Engineer 프로필 차단 등록
   */
  public async saveBlockProfile(user: User, dto: RequestProfileBlockDto) {
    const profile = await this.profileRepository.findOne({
      where: {
        profileId: dto.profileId,
        isDeleted: false,
      },
    });

    if (!profile) {
      throw new NotFoundException('존재하지 않는 프로필입니다.');
    }

    const liked = await this.likeRepository.findOne({
      where: {
        userId: +user.userId as any,
        targetType: TargetType.PROFILE,
        targetId: dto.profileId,
        isDeleted: false,
      },
    });

    if (liked) {
      throw new ConflictException(
        '해당 프로필은 관심 등록되어 있어 차단할 수 없습니다.',
      );
    }

    const existing = await this.blockRepository.findOne({
      where: {
        userId: +user.userId as any,
        targetType: TargetType.PROFILE,
        targetId: dto.profileId,
        isDeleted: false,
      },
    });

    if (existing) {
      return { blocked: true, profileId: dto.profileId };
    }

    const softDeleted = await this.blockRepository.findOne({
      where: {
        userId: +user.userId as any,
        targetType: TargetType.PROFILE,
        targetId: dto.profileId,
        isDeleted: true,
      },
      withDeleted: true,
    });

    if (softDeleted) {
      softDeleted.isDeleted = false;
      softDeleted.deletedDate = null;
      await this.blockRepository.save(softDeleted);
      return { blocked: true, profileId: dto.profileId };
    }

    const newBlock = this.blockRepository.create({
      userId: +user.userId as any,
      targetType: TargetType.PROFILE,
      targetId: dto.profileId,
    });

    await this.blockRepository.save(newBlock);
    return { blocked: true, profileId: dto.profileId };
  }

  /**
   * Engineer 프로필 신고 등록
   */
  public async saveReportProfile(user: User, dto: RequestProfileReportDto) {
    const profile = await this.profileRepository.findOne({
      where: {
        profileId: dto.profileId,
        isDeleted: false,
      },
    });

    if (!profile) {
      throw new NotFoundException('존재하지 않는 프로필입니다.');
    }

    const newReport = this.reportRepository.create({
      userId: user.userId as any,
      targetType: TargetType.PROFILE,
      targetId: dto.profileId,
      reason: dto.reason,
    });

    await this.reportRepository.save(newReport);

    return { reported: true, profileId: dto.profileId };
  }

  /**
   * 프로젝트 관심 등록
   */
  public async saveLikeProject(user: User, dto: RequestProjectLikeDto) {
    const project = await this.projectRepository.findOne({
      where: { projectId: dto.projectId, isDeleted: false },
    });

    if (!project) {
      throw new NotFoundException('존재하지 않는 프로젝트입니다.');
    }

    const blocked = await this.blockRepository.findOne({
      where: {
        userId: +user.userId as any,
        targetType: TargetType.PROJECT,
        targetId: dto.projectId,
        isDeleted: false,
      },
    });

    if (blocked) {
      throw new ConflictException(
        '해당 프로젝트는 차단되어 있어 관심 등록할 수 없습니다.',
      );
    }

    const existing = await this.likeRepository.findOne({
      where: {
        userId: +user.userId as any,
        targetType: TargetType.PROJECT,
        targetId: dto.projectId,
      },
    });

    if (existing) {
      return { liked: true, projectId: dto.projectId };
    }

    const softDeleted = await this.likeRepository.findOne({
      where: {
        userId: user.userId as any,
        targetType: TargetType.PROJECT,
        targetId: dto.projectId,
        isDeleted: true,
      },
      withDeleted: true,
    });

    if (softDeleted) {
      softDeleted.isDeleted = false;
      softDeleted.deletedDate = null;
      await this.likeRepository.save(softDeleted);
      return { liked: true, projectId: dto.projectId };
    }

    const newLike = this.likeRepository.create({
      userId: user.userId as any,
      targetType: TargetType.PROJECT,
      targetId: dto.projectId,
    });

    await this.likeRepository.save(newLike);
    return { liked: true, projectId: dto.projectId };
  }

  /**
   * 관심 프로젝트 리스트 조회
   * @describe 관심 프로젝트 리스트를 조회합니다.
   */
  public async findAllLikeProject(user: User): Promise<LikeProjectDto[]> {
    const likes = await this.likeRepository.findLikeProjectByUserId(+user.userId)
    const targetIds = likes.map((like) => like.targetId);
    const projects = await this.projectService.findByIds(targetIds);
    return this.mapper.toLikeProjectDto(projects);
  }

  /**
   * 프로젝트 차단 등록
   */
  public async saveBlockProject(user: User, dto: RequestProjectBlockDto) {
    const project = await this.projectRepository.findOne({
      where: { projectId: dto.projectId, isDeleted: false },
    });

    if (!project) {
      throw new NotFoundException('존재하지 않는 프로젝트입니다.');
    }

    const liked = await this.likeRepository.findOne({
      where: {
        userId: +user.userId as any,
        targetType: TargetType.PROJECT,
        targetId: dto.projectId,
        isDeleted: false,
      },
    });

    if (liked) {
      throw new ConflictException(
        '해당 프로젝트는 관심 등록되어 있어 차단할 수 없습니다.',
      );
    }
    const existing = await this.blockRepository.findOne({
      where: {
        userId: user.userId as any,
        targetType: TargetType.PROJECT,
        targetId: dto.projectId,
        isDeleted: false,
      },
    });

    if (existing) {
      return { blocked: true, projectId: dto.projectId };
    }

    const softDeleted = await this.blockRepository.findOne({
      where: {
        userId: user.userId as any,
        targetType: TargetType.PROJECT,
        targetId: dto.projectId,
        isDeleted: true,
      },
      withDeleted: true,
    });

    if (softDeleted) {
      softDeleted.isDeleted = false;
      softDeleted.deletedDate = null;
      await this.blockRepository.save(softDeleted);
      return { blocked: true, projectId: dto.projectId };
    }

    const newBlock = this.blockRepository.create({
      userId: user.userId as any,
      targetType: TargetType.PROJECT,
      targetId: dto.projectId,
    });

    await this.blockRepository.save(newBlock);
    return { blocked: true, projectId: dto.projectId };
  }

  /**
   * 프로젝트 신고 등록
   */
  public async saveReportProject(user: User, dto: RequestProjectReportDto) {
    const project = await this.projectRepository.findOne({
      where: { projectId: dto.projectId, isDeleted: false },
    });

    if (!project) {
      throw new NotFoundException('존재하지 않는 프로젝트입니다.');
    }

    const newReport = this.reportRepository.create({
      userId: user.userId as any,
      targetType: TargetType.PROJECT,
      targetId: dto.projectId,
      reason: dto.reason,
    });

    await this.reportRepository.save(newReport);

    return { reported: true, profileId: dto.projectId };
  }
}
