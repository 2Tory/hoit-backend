import { Equal, Transaction } from 'typeorm';
// ** Nest Imports
import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import BlockRepository from '../repository/block.repository';
import LikeRepository from '../repository/like.repository';
import ReportRepository from '../repository/report.repository';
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
  InternalServerErrorException,
  BlockProjectDto,
  LikeProfileDto,
  BlockProfileDto,
} from 'common-nestjs';
import ProjectService from '../../project/service/project.service';
import { InteractionResponseMapper } from '../mapper/interaction.response.mapper';
import { Transactional } from 'typeorm-transactional';
import { InteractionMapper } from '../mapper/interaction.mapper';
import Like from '../domain/like.entity';
import Block from '../domain/block.entity';
import ProfileHelperService from '../../profile/service/profile.helper.service';

@Injectable()
export default class InteractionService {
  constructor(
    private readonly blockRepository: BlockRepository,
    private readonly likeRepository: LikeRepository,
    private readonly reportRepository: ReportRepository,
    private readonly profileRepository: ProfileRepository,
    @Inject(forwardRef(() => ProjectService))
    private readonly projectService: ProjectService,
    @Inject(forwardRef(() => ProfileHelperService))
    private readonly profileHelperService: ProfileHelperService,
  ) {}

  private logger = new Logger(InteractionService.name);

  private mapper = new InteractionMapper();
  private responseMapper = new InteractionResponseMapper();

  /**
   * 내가 등록한 관심(프로필+프로젝트) 총 개수
   */
  public async countMyLikes(userId: number): Promise<number> {
    try {
      const [profileLikes, projectLikes] = await Promise.all([
        this.likeRepository.count({
          where: {
            userId: Equal(userId),
            targetType: TargetType.PROFILE,
            isDeleted: false,
          },
        }),
        this.likeRepository.count({
          where: {
            userId: Equal(userId),
            targetType: TargetType.PROJECT,
            isDeleted: false,
          },
        }),
      ]);

      return profileLikes + projectLikes;
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '관심(좋아요) 개수 조회 중 오류가 발생했습니다.',
      );
    }
  }

  /**
   * Engineer 프로필 관심 등록
   */
  @Transactional()
  public async saveLikeProfile(user: User, dto: RequestProfileLikeDto) {
    const { profileId } = dto;
    const userId = +user.userId as any;
    try {
      await this.profileHelperService.findOneByProfileId(profileId);

      await this.checkBlocked(userId, profileId, TargetType.PROFILE);

      const existing = await this.likeRepository.findOneExisting(
        userId,
        profileId,
        TargetType.PROFILE,
      );

      if (existing) {
        if (existing.deletedDate === null) {
          // 관심 취소
          await this.cancelLike(existing);
          return 'cancel';
        } else {
          await this.restoreSoftDeletedLike(existing);
          return 'save';
        }
      }

      const newLike = this.mapper.toEntityFromProfileLikeDto(userId, dto);
      await this.likeRepository.save(newLike);

      return 'save';
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      )
        throw error;
      throw new InternalServerErrorException(
        `프로필 관심 등록 및 취소 중 오류 발생했습니다`,
      );
    }
  }

  /**
   * 관심 프로필 리스트 조회
   * @describe 관심 프로필 리스트를 조회합니다.
   */
  public async findAllLikeProfile(user: User): Promise<LikeProfileDto[]> {
    const likes = await this.likeRepository.findAllByUserId(
      +user.userId,
      TargetType.PROFILE,
    );
    const targetIds = likes.map((like) => like.targetId);
    const profiles = await this.profileHelperService.findByIds(targetIds);
    return this.responseMapper.toLikeProfileDto(profiles);
  }

  /**
   * Engineer 프로필 차단 여부 확인
   */
  public async findOneBlockProfile(
    userId: number,
    profileId: number,
  ): Promise<Block> {
    return await this.blockRepository.findOneExisting(
      userId,
      profileId,
      TargetType.PROFILE,
    );
  }

  /**
   * Engineer 프로필 차단 등록
   */
  public async saveBlockProfile(user: User, dto: RequestProfileBlockDto) {
    const { profileId } = dto;
    const userId = +user.userId as any;
    try {
      await this.profileHelperService.findOneByProfileId(profileId);
      await this.checkLiked(userId, profileId, TargetType.PROJECT);
      const existing = await this.blockRepository.findOneExisting(
        userId,
        profileId,
        TargetType.PROFILE,
      );

      if (existing) {
        if (existing.deletedDate == null) {
          await this.cancelBlock(existing);
          return 'cancel';
        } else {
          await this.restoreSoftDeletedBlock(existing);
          return 'save';
        }
      }
      const newBlock = this.mapper.toEntityFromProfileBlockDto(userId, dto);
      await this.blockRepository.save(newBlock);
      return 'save';
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      )
        throw error;
      throw new InternalServerErrorException(
        `프로필 차단 등록 및 취소 중 오류 발생했습니다`,
      );
    }
  }

  /**
   * 프로필 차단 리스트 조회
   * @describe 프로필 차단 리스트를 조회합니다.
   */
  public async findAllBlockProfile(user: User): Promise<BlockProfileDto[]> {
    const blocks = await this.blockRepository.findAllByUserId(
      +user.userId,
      TargetType.PROFILE,
    );
    const targetIds = blocks.map((block) => block.targetId);
    const profiles = await this.profileHelperService.findByIds(targetIds);
    return this.responseMapper.toBlockProfileDto(profiles);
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
   * 프로젝트 관심 등록 및 취소
   */
  @Transactional()
  public async saveLikeProject(user: User, dto: RequestProjectLikeDto) {
    const { projectId } = dto;
    const userId = +user.userId as any;
    try {
      await this.projectService.findOneById(projectId);

      await this.checkBlocked(userId, projectId, TargetType.PROJECT);

      const existing = await this.likeRepository.findOneExisting(
        userId,
        projectId,
        TargetType.PROJECT,
      );

      if (existing) {
        if (existing.deletedDate === null) {
          await this.cancelLike(existing);
          return 'cancel';
        } else {
          const softDeleted = await this.restoreSoftDeletedLike(existing);
          return 'save';
        }
      }

      const newLike = this.mapper.toEntityFromProjectLikeDto(userId, dto);

      await this.likeRepository.save(newLike);
      return 'save';
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      )
        throw error;
      throw new InternalServerErrorException(
        `프로젝트 관심 등록 및 취소 중 오류 발생했습니다`,
      );
    }
  }

  /**
   * 관심 프로젝트 리스트 조회
   * @describe 관심 프로젝트 리스트를 조회합니다.
   */
  public async findAllLikeProject(user: User): Promise<LikeProjectDto[]> {
    const likes = await this.likeRepository.findAllByUserId(
      +user.userId,
      TargetType.PROJECT,
    );
    const targetIds = likes.map((like) => like.targetId);
    const projects = await this.projectService.findByIds(targetIds);
    return this.responseMapper.toLikeProjectDto(projects);
  }

  /**
   * 프로젝트 차단 등록
   */
  @Transactional()
  public async saveBlockProject(user: User, dto: RequestProjectBlockDto) {
    const { projectId } = dto;
    const userId = +user.userId as any;
    try {
      await this.projectService.findOneById(projectId);

      await this.checkLiked(userId, projectId, TargetType.PROJECT);

      const existing = await this.blockRepository.findOneExisting(
        userId,
        projectId,
        TargetType.PROJECT,
      );

      if (existing) {
        if (existing.deletedDate == null) {
          await this.cancelBlock(existing);
          return 'cancel';
        } else {
          await this.restoreSoftDeletedBlock(existing);
          return 'save';
        }
      }
      const newBlock = this.mapper.toEntityFromProjectBlockDto(userId, dto);

      await this.blockRepository.save(newBlock);
      return 'save';
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      )
        throw error;
      throw new InternalServerErrorException(
        `프로젝트 차단 등록 및 취소 중 오류 발생했습니다`,
      );
    }
  }

  /** 프로젝트 관심 취소
   * @describe 프로젝트 관심 취소합니다.
   */
  private async cancelBlock(block: Block): Promise<void> {
    await this.blockRepository.update(block.blockId, { isDeleted: true });
    await this.blockRepository.softDelete(block.blockId);
  }
  /**
   * 차단 프로젝트 리스트 조회
   * @param user 유저ID
   * @returns BlockProjectDto[]
   */
  public async findAllBlockProject(user: User): Promise<BlockProjectDto[]> {
    const blocks = await this.blockRepository.findAllByUserId(
      +user.userId,
      TargetType.PROJECT,
    );
    const targetIds = blocks.map((block) => block.targetId);
    const projects = await this.projectService.findByIds(targetIds);
    return this.responseMapper.toBlockProjectDto(projects);
  }

  /**
   * 프로젝트 신고 등록
   */
  public async saveReportProject(user: User, dto: RequestProjectReportDto) {
    const project = await this.projectService.findOneById(dto.projectId);

    const newReport = this.reportRepository.create({
      userId: user.userId as any,
      targetType: TargetType.PROJECT,
      targetId: dto.projectId,
      reason: dto.reason,
    });

    await this.reportRepository.save(newReport);

    return { reported: true, projectId: dto.projectId };
  }

  /**
   * 회원 탈퇴 시 본인의 좋아요/차단 정보 삭제
   * @param userId 회원 id
   * @param profileId 본인 프로필 id
   * @param projectIds 본인이 메이커인 프로젝트 id
   */
  @Transactional()
  public async softDeleteMyInteractions(
    userId: number,
    profileId: number,
    projectIds: number[],
  ): Promise<void> {
    try {
      // 본인이 관심을 준 프로필 및 프로젝트 정보 제거
      await this.likeRepository.softDeleteMyLikesWithUpdate(userId);
      await this.likeRepository.softDeleteIncomingLikesWithUpdate(
        profileId,
        projectIds,
      );

      // 본인이 차단한 프로필 및 프로젝트 정보 제거
      await this.blockRepository.softDeleteMyBlocksWithUpdate(userId);
      await this.blockRepository.softDeleteIncomingBlocksWithUpdate(
        profileId,
        projectIds,
      );
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        '유저의 관심 및 차단 프로필/프로젝트 정보 삭제 시 오류가 발생했습니다.',
      );
    }
  }

  /** 프로필 / 포트폴리오 관심 취소
   * @describe 프로필 / 프로젝트 관심 취소합니다.
   */
  private async cancelLike(like: Like): Promise<void> {
    await this.likeRepository.update(like.likeId, { isDeleted: true });
    await this.likeRepository.softDelete(like.likeId);
  }

  /**
   * 프로필 / 포트폴리오 차단 체크
   * @param userId 유저 ID
   * @param targetId 타겟ID(프로필ID 혹은 프로젝트ID)
   * @param targetType ENUM TargetType(프로필, 프로젝트)
   */
  private async checkBlocked(
    userId: number,
    targetId: number,
    targetType: TargetType,
  ): Promise<void> {
    const blocked = await this.blockRepository.findOne({
      where: { userId: Equal(userId), targetType, targetId, deletedDate: null },
    });
    if (blocked) {
      const message =
        targetType === TargetType.PROFILE
          ? '해당 프로필은 차단되어 있어 관심 등록할 수 없습니다.'
          : '해당 프로젝트는 차단되어 있어 관심 등록할 수 없습니다.';

      throw new ConflictException(message);
    }
  }
  /**
   * 프로필 / 포트폴리오 관심 체크
   * @param userId 유저 ID
   * @param targetId 타겟ID(프로필ID 혹은 프로젝트ID)
   * @param targetType ENUM TargetType(프로필, 프로젝트)
   */
  private async checkLiked(
    userId: number,
    targetId: number,
    targetType: TargetType,
  ): Promise<void> {
    const liked = await this.likeRepository.findOne({
      where: { userId: Equal(userId), targetType, targetId, deletedDate: null },
    });
    if (liked) {
      const message =
        targetType === TargetType.PROFILE
          ? '해당 프로필은 관심 등록되어 있어 차단할 수 없습니다.'
          : '해당 프로젝트는 관심 등록되어 있어 차단할 수 없습니다.';

      throw new ConflictException(message);
    }
  }

  private async findExistingLike(
    userId: number,
    targetId: number,
    targetType: TargetType,
  ): Promise<Like> {
    return this.likeRepository.findOne({
      where: { userId: Equal(userId), targetId, targetType, deletedDate: null },
    });
  }

  /**
   * 삭제된 like(프로젝트, 프로필) 복구
   * @param userId 유저 ID
   * @param targetId 타겟 ID(프로젝트 ID 혹은 프로필 ID)
   * @param targetType Enum TargetType
   * @returns Boolean
   */
  private async restoreSoftDeletedLike(like: Like): Promise<boolean> {
    like.isDeleted = false;
    like.deletedDate = null;
    await this.likeRepository.save(like);

    return true;
  }

  /**
   * 삭제된 Block(프로젝트, 프로필) 복구
   * @param userId 유저 ID
   * @param targetId 타겟 ID(프로젝트 ID 혹은 프로필 ID)
   * @param targetType Enum TargetType
   * @returns Boolean
   */
  private async restoreSoftDeletedBlock(block: Block): Promise<boolean> {
    block.isDeleted = false;
    block.deletedDate = null;
    await this.blockRepository.save(block);

    return true;
  }
}
