// ** Nest Imports
import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { Equal } from 'typeorm';

// ** Custom Module Imports
import PortfolioImageRepository from '../repository/portfolio-image.repository';
import PortfolioPositionRepository from '../repository/portfolio-position.repository';
import PortfolioStackRepository from '../repository/portfolio-stack.repository';
import PortfolioUrlRepository from '../repository/portfolio-url.repository';
import PortfolioRepository from '../repository/portfolio.repository';
import Portfolio from '../domain/portfolio.entity';
import User from '../../user/domain/user.entity';
import {
  BadRequestException,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
  PortfolioListDto,
} from 'common-nestjs';
import PortfolioMapper from '../mapper/portfolio.mapper';
// ** Utils Imports

// ** Dto Imports
import { RequestPortfolioSaveDto } from 'common-nestjs';
import { RequestPortfolioUpdateDto } from 'common-nestjs';
import { RequestPortfolioDisplayOrderUpdateDto } from 'common-nestjs';
import { Transactional } from 'typeorm-transactional';
import PortfolioResponseMapper from '../mapper/portfolio.response.mapper';
import StackService from '../../stack/service/stack.service';
import { ModuleRef } from '@nestjs/core';
import UserService from '../../user/service/user.service';

@Injectable()
export default class PortfolioService {
  constructor(
    private readonly portfolioImageRepository: PortfolioImageRepository,
    private readonly portfolioPositionRepository: PortfolioPositionRepository,
    private readonly portfolioStackRepository: PortfolioStackRepository,
    private readonly portfolioUrlRepository: PortfolioUrlRepository,
    private readonly portfolioRepository: PortfolioRepository,
    @Inject(forwardRef(() => StackService))
    private readonly stackService: StackService,
    private readonly moduleRef: ModuleRef,
  ) {}

  private logger = new Logger(PortfolioService.name);

  private mapper = new PortfolioMapper();
  private responseMapper = new PortfolioResponseMapper();

  /**
   * 포트폴리오 저장
   * @description: 유저 포트폴리오 정보를 저장합니다
   */
  @Transactional()
  public async save(
    user: User,
    dto: RequestPortfolioSaveDto,
  ): Promise<Portfolio> {
    try {
      const count = await this.portfolioRepository.count({
        where: { userId: Equal(user.userId) },
      });

      const port = this.mapper.toEntityFromSavePortfolio(dto, user, count + 1);

      // 포트폴리오 저장
      const portfolio = await this.portfolioRepository.save(port);

      // 포지션 저장
      for (const position of dto.positions ?? []) {
        const info = this.mapper.toEntityFromSavePortfolioPosition(
          portfolio,
          position,
        );
        await this.portfolioPositionRepository.save(info);
      }

      // 스택 저장
      for (const stack of dto.stacks ?? []) {
        const info = await this.stackService.findOrSaveStack(stack);
        const stackInfo = this.mapper.toEntityFromSavePortfolioStack(
          portfolio,
          info,
        );
        await this.portfolioStackRepository.save(stackInfo);
      }

      // 이미지 저장
      for (const image of dto.portfolioImages ?? []) {
        await this.portfolioImageRepository.save(
          this.mapper.toEntityFromSavePortfolioImage(portfolio, image),
        );
      }

      // url 저장
      for (const url of dto.urls ?? []) {
        await this.portfolioUrlRepository.save(
          this.mapper.toEntityFromSavePortfolioUrl(port, url),
        );
      }

      return await this.findOne(user, port.portfolioId);
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `포트폴리오 저장 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * 포트폴리오 수정
   * @description: 유저 포트폴리오 정보를 수정합니다.
   */
  @Transactional()
  public async update(
    user: User,
    dto: RequestPortfolioUpdateDto,
  ): Promise<Portfolio> {
    try {
      const exist = await this.portfolioRepository.findOneByPortfolioId(
        dto.portfolioId,
      );
      if (!exist) {
        throw new NotFoundException('해당 포트폴리오가 존재하지 않습니다.');
      }

      // 포트폴리오 수정
      const port = this.mapper.toEntityFromUpdatePortfolio(dto, user);
      const portfolio = await this.portfolioRepository.save(port);

      // 기존 포지션들 조회
      const existingPositions = await this.portfolioPositionRepository.find({
        where: {
          portfolioId: Equal(portfolio.portfolioId),
          deletedDate: null,
        },
      });

      // DTO에 포함된 포지션, 이름
      const dtoPositionIds = new Set(
        (dto.positions ?? [])
          .filter(
            (p) =>
              !p.isDeleted &&
              p.portfolioPositionId != null &&
              p.portfolioPositionId > 0,
          )
          .map((p) => p.portfolioPositionId),
      );

      const dtoPositionNames = new Set(
        (dto.positions ?? [])
          .filter((p) => !p.isDeleted && p.position)
          .map((p) => p.position.toLowerCase().trim()),
      );

      // DTO에 포함되지 않은 기존 포지션들 삭제
      const positionsToDelete = existingPositions.filter((existingPosition) => {
        const isInDtoById = dtoPositionIds.has(
          existingPosition.portfolioPositionId,
        );
        const isInDtoByName = dtoPositionNames.has(
          existingPosition.position.toLowerCase().trim(),
        );
        return !isInDtoById && !isInDtoByName;
      });

      // 삭제할 포지션들을 일괄 삭제
      if (positionsToDelete.length > 0) {
        const positionIdsToDelete = positionsToDelete.map(
          (p) => p.portfolioPositionId,
        );
        await this.portfolioPositionRepository.softDeletePositionWithUpdate(
          positionIdsToDelete,
        );
      }

      // 포지션 수정 및 추가
      for (const position of dto.positions ?? []) {
        // 삭제 처리
        if (position.isDeleted && position.portfolioPositionId) {
          await this.portfolioPositionRepository.softDeleteWithUpdate(
            position.portfolioPositionId,
          );
          continue;
        }

        // portfolioPositionId가 있으면 현재 포트폴리오에 속한 포지션인지 확인
        const current =
          position.portfolioPositionId != null &&
          position.portfolioPositionId > 0
            ? await this.portfolioPositionRepository.findOne({
                where: {
                  portfolioPositionId: position.portfolioPositionId,
                  portfolioId: Equal(portfolio.portfolioId),
                  deletedDate: null,
                },
              })
            : null;

        if (current) {
          // 같은 이름의 다른 포지션이 있는지 확인
          const duplicate = await this.portfolioPositionRepository.findOne({
            where: {
              portfolioId: Equal(portfolio.portfolioId),
              position: position.position,
              deletedDate: null,
            },
          });

          if (
            duplicate &&
            duplicate.portfolioPositionId !== position.portfolioPositionId
          ) {
            throw new BadRequestException(
              `이미 '${position.position}' 포지션이 존재합니다.`,
            );
          }

          const info = this.mapper.toEntityFromUpdatePortfolioPosition(
            portfolio,
            position,
          );
          await this.portfolioPositionRepository.save(info);
        } else {
          // 새로운 포지션 추가
          // 같은 이름의 포지션이 이미 있는지 확인
          const duplicate = await this.portfolioPositionRepository.findOne({
            where: {
              portfolioId: Equal(portfolio.portfolioId),
              position: position.position,
              deletedDate: null,
            },
          });

          if (duplicate) {
            throw new BadRequestException(
              `이미 '${position.position}' 포지션이 존재합니다.`,
            );
          }

          const info = this.mapper.toEntityFromSavePortfolioPosition(
            portfolio,
            position.position,
          );
          await this.portfolioPositionRepository.save(info);
        }
      }

      // 기존 스택들 조회
      const existingStacks = await this.portfolioStackRepository.find({
        where: {
          portfolioId: Equal(portfolio.portfolioId),
          deletedDate: null,
        },
        relations: ['stack'],
      });

      // DTO에 포함된 스택 ID 집합 (삭제되지 않은 것들, 처리하면서 수집)
      const processedStackIds = new Set<number>();

      // 스택 수정 및 추가
      for (const stack of dto.stacks ?? []) {
        // 스택을 찾거나 생성
        const stackEntity = await this.stackService.findOrSaveStack(stack);

        // 기존 포트폴리오 스택 조회
        const existingPortfolioStack =
          await this.portfolioStackRepository.findOne({
            where: {
              portfolioId: Equal(portfolio.portfolioId),
              stack: Equal(stackEntity.stackId),
              deletedDate: null,
            },
          });

        if (existingPortfolioStack) {
          // 기존 스택이 있으면 업데이트
          processedStackIds.add(stackEntity.stackId);
          const stackInfo = this.mapper.toEntityFromUpdatePortfolioStack(
            portfolio,
            stackEntity,
            stack,
          );
          stackInfo.portfolioStackId = existingPortfolioStack.portfolioStackId;
          await this.portfolioStackRepository.save(stackInfo);
        } else {
          // 기존 스택이 없으면 새로 추가
          processedStackIds.add(stackEntity.stackId);
          const stackInfo = this.mapper.toEntityFromSavePortfolioStack(
            portfolio,
            stackEntity,
          );
          await this.portfolioStackRepository.save(stackInfo);
        }
      }

      // DTO에 포함되지 않은 기존 스택들 삭제
      const stacksToDelete = existingStacks.filter((existingStack) => {
        if (!existingStack.stack) return true;
        return !processedStackIds.has(existingStack.stack.stackId);
      });

      if (stacksToDelete.length > 0) {
        const stackIdsToDelete = stacksToDelete.map((s) => s.portfolioStackId);
        await this.portfolioStackRepository.softDeleteStackWithUpdate(
          stackIdsToDelete,
        );
      }

      // 기존 이미지들 조회
      const existingImages = await this.portfolioImageRepository.find({
        where: {
          portfolioId: Equal(portfolio.portfolioId),
          deletedDate: null,
        },
      });

      // DTO에 포함된 이미지 ID 집합 (삭제되지 않은 것들)
      const dtoImageIds = new Set(
        (dto.portfolioImages ?? [])
          .filter(
            (img) =>
              !img.isDeleted &&
              img.portfolioImageId != null &&
              img.portfolioImageId > 0,
          )
          .map((img) => img.portfolioImageId),
      );

      // DTO에 포함되지 않은 기존 이미지들 삭제
      const imagesToDelete = existingImages.filter((existingImage) => {
        return !dtoImageIds.has(existingImage.portfolioImageId);
      });

      if (imagesToDelete.length > 0) {
        const imageIdsToDelete = imagesToDelete.map(
          (img) => img.portfolioImageId,
        );
        await this.portfolioImageRepository.softDeleteWithUpdate(
          imageIdsToDelete,
        );
      }

      // 이미지 수정 및 추가
      for (const image of dto.portfolioImages ?? []) {
        // 삭제 처리
        if (image.isDeleted && image.portfolioImageId) {
          await this.portfolioImageRepository.softDeleteWithUpdate(
            image.portfolioImageId,
          );
          continue;
        }

        // portfolioImageId가 있으면 현재 포트폴리오에 속한 이미지인지 확인
        const current =
          image.portfolioImageId != null && image.portfolioImageId > 0
            ? await this.portfolioImageRepository.findOne({
                where: {
                  portfolioImageId: image.portfolioImageId,
                  portfolioId: Equal(portfolio.portfolioId),
                  deletedDate: null,
                },
              })
            : null;

        if (current) {
          // 기존 이미지 수정
          const info = this.mapper.toEntityFromUpdatePortfolioImage(
            portfolio,
            image,
          );
          await this.portfolioImageRepository.save(info);
        } else {
          // 새로운 이미지 추가
          const imageInfo = this.mapper.toEntityFromSavePortfolioImage(
            portfolio,
            image,
          );
          await this.portfolioImageRepository.save(imageInfo);
        }
      }

      // 기존 URL들 조회
      const existingUrls = await this.portfolioUrlRepository.find({
        where: {
          portfolioId: Equal(portfolio.portfolioId),
          deletedDate: null,
        },
      });

      // DTO에 포함된 URL ID 집합 (삭제되지 않은 것들)
      const dtoUrlIds = new Set(
        (dto.urls ?? [])
          .filter(
            (url) =>
              !url.isDeleted &&
              url.portfolioUrlId != null &&
              url.portfolioUrlId > 0,
          )
          .map((url) => url.portfolioUrlId),
      );

      // DTO에 포함되지 않은 기존 URL들 삭제
      const urlsToDelete = existingUrls.filter((existingUrl) => {
        return !dtoUrlIds.has(existingUrl.portfolioUrlId);
      });

      if (urlsToDelete.length > 0) {
        const urlIdsToDelete = urlsToDelete.map((url) => url.portfolioUrlId);
        await this.portfolioUrlRepository.softDeleteWithUpdate(urlIdsToDelete);
      }

      // URL 수정 및 추가
      for (const url of dto.urls ?? []) {
        // 삭제 처리
        if (url.isDeleted && url.portfolioUrlId) {
          await this.portfolioUrlRepository.softDeleteWithUpdate(
            url.portfolioUrlId,
          );
          continue;
        }

        // portfolioUrlId가 있으면 현재 포트폴리오에 속한 URL인지 확인
        const current =
          url.portfolioUrlId != null && url.portfolioUrlId > 0
            ? await this.portfolioUrlRepository.findOne({
                where: {
                  portfolioUrlId: url.portfolioUrlId,
                  portfolioId: Equal(portfolio.portfolioId),
                  deletedDate: null,
                },
              })
            : null;

        if (current) {
          // 기존 URL 수정
          const info = this.mapper.toEntityFromUpdatePortfolioUrl(
            portfolio,
            url,
          );
          await this.portfolioUrlRepository.save(info);
        } else {
          // 새로운 URL 추가
          const urlInfo = this.mapper.toEntityFromSavePortfolioUrl(
            portfolio,
            url,
          );
          await this.portfolioUrlRepository.save(urlInfo);
        }
      }

      return await this.findOne(user, portfolio.portfolioId);
    } catch (error) {
      this.logger.error(error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        `포트폴리오 수정 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * 포트폴리오 soft 삭제
   * @description: 유저 포트폴리오 정보를 soft 삭제합니다
   */
  @Transactional()
  public async softDelete(user: User, portfolioId: number): Promise<any> {
    try {
      const exist = await this.portfolioRepository.findOne({
        where: { userId: Equal(user.userId), portfolioId, deletedDate: null },
      });

      if (!exist)
        throw new NotFoundException('해당 포트폴리오가 존재하지 않습니다.');

      await this.softDeleteAttribute(exist.portfolioId);

      const displayOrder = exist.displayOrder;
      await this.portfolioRepository
        .createQueryBuilder()
        .update(Portfolio)
        .set({ displayOrder: () => 'displayOrder - 1' })
        .where('userId = :userId', { userId: user.userId })
        .andWhere('displayOrder > :displayOrder', { displayOrder })
        .execute();

      // 포트폴리오 삭제.
      return await this.portfolioRepository.softDeleteWithUpdate(portfolioId);
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `포트폴리오 삭제 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * 포트폴리오 전체 soft 삭제
   * @description: 유저 포트폴리오 전체 정보를 soft 삭제합니다
   */
  @Transactional()
  public async softDeleteAll(userId: number): Promise<any> {
    try {
      const portfolios = await this.portfolioRepository.find({
        where: { userId: Equal(userId), isDeleted: false },
        select: ['portfolioId'],
      });
      const portfolioIds = portfolios.map((p) => p.portfolioId);
      // 포트폴리오 삭제
      await this.softDeleteAttribute(portfolioIds);
      await this.portfolioRepository.softDeleteWithUpdate(portfolioIds);
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `포트폴리오 삭제 중 문제가 발생했습니다`,
      );
    }
  }

  @Transactional()
  private async softDeleteAttribute(
    portfolioIds: number[] | number,
  ): Promise<void> {
    try {
      await this.portfolioImageRepository.softDeleteWithUpdate(portfolioIds);
      await this.portfolioPositionRepository.softDeleteWithUpdate(portfolioIds);
      await this.portfolioStackRepository.softDeleteWithUpdate(portfolioIds);
      await this.portfolioUrlRepository.softDeleteWithUpdate(portfolioIds);
    } catch (error) {
      this.logger.error(error.stack);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `포트폴리오 세부 내용 삭제 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * 포트폴리오 전체 조회
   * @description: 유저 포트폴리오 전체 정보를 조회합니다
   */
  public async findAllMe(user: User): Promise<PortfolioListDto> {
    // ModuleRef를 사용하여 런타임에 UserService를 가져와 순환 참조 방지
    const userService = this.moduleRef.get(UserService, { strict: false });
    const userInfo = await userService.findOneIsPortfolio(user.userId);
    const portfolioList = await this.portfolioRepository.find({
      where: { userId: Equal(user.userId), deletedDate: null },
      relations: [
        'portfolioPositions',
        'portfolioStacks.stack',
        'portfolioImages',
        'portfolioUrls',
      ],
      order: {
        displayOrder: 'ASC',
      },
    });

    return this.responseMapper.toPortfolioListDto(userInfo, portfolioList);
  }

  /**
   * 다른 유저의 포트폴리오 전체 조회
   * @description: 본인이면 항상 허용, 타인이면 isPortfolio=true일 때만 허용
   */
  public async findListByUser(
    user: User,
    targetUserId: number,
  ): Promise<PortfolioListDto> {
    const own = +user.userId === +targetUserId;

    // ModuleRef를 사용하여 런타임에 UserService를 가져와 순환 참조 방지
    const userService = this.moduleRef.get(UserService, { strict: false });
    const targetUserInfo = await userService.findOneIsPortfolio(targetUserId);

    if (!own && !targetUserInfo.isPortfolio) {
      throw new ForbiddenException('해당 유저의 포트폴리오는 비공개입니다.');
    }

    const portfolioList = await this.portfolioRepository.find({
      where: { userId: Equal(targetUserId), deletedDate: null },
      relations: [
        'portfolioPositions',
        'portfolioStacks.stack',
        'portfolioImages',
        'portfolioUrls',
      ],
      order: { displayOrder: 'ASC' },
    });

    return this.responseMapper.toPortfolioListDto(
      targetUserInfo,
      portfolioList,
    );
  }

  /**
   * 포트폴리오 단일 조회
   * @description: 유저 포트폴리오 단일 정보를 조회합니다
   */
  public async findOne(user: User, portfolioId: number): Promise<Portfolio> {
    const portfolio = await this.portfolioRepository.findOneByPortfolioId(
      portfolioId,
    );
    if (!portfolio)
      throw new NotFoundException('존재하지 않는 포트폴리오입니다.');
    if (user.userId !== +portfolio.userId.userId) {
      // ModuleRef를 사용하여 런타임에 UserService를 가져와 순환 참조 방지
      const userService = this.moduleRef.get(UserService, { strict: false });
      const isPortfolio = await userService.findOneIsPortfolio(
        +portfolio.userId.userId,
      );
      if (!isPortfolio.isPortfolio)
        throw new ForbiddenException('해당 포트폴리오 조회 권한이 없습니다.');
    }
    return portfolio;
  }

  /**
   * 포트폴리오 우선순위 수정
   * @description: 유저 포트폴리오 리스트 우선순위를 수정합니다.
   */
  @Transactional()
  public async updateDisplayOrder(
    user: User,
    dto: RequestPortfolioDisplayOrderUpdateDto,
  ): Promise<PortfolioListDto> {
    try {
      const ids = dto.portfolios.map((p) => p.portfolioId);
      const displayOrders = dto.portfolios.map((p) => p.displayOrder);

      // 포트폴리오 ID 중복 체크
      if (new Set(ids).size !== ids.length) {
        throw new BadRequestException(
          '중복된 포트폴리오 ID가 포함되어 있습니다.',
        );
      }
      if (new Set(displayOrders).size !== displayOrders.length) {
        throw new BadRequestException('중복된 우선순위가 있습니다.');
      }
      const isSequential = (numbers: number[]) => {
        const sorted = [...numbers].sort((a, b) => a - b);
        return sorted.every((num, idx) => num === idx + 1);
      };

      if (!isSequential(displayOrders)) {
        throw new BadRequestException(
          '우선순위는 1부터 시작하는 연속된 숫자여야 합니다.',
        );
      }
      const exists = await this.portfolioRepository.find({
        where: { userId: Equal(user.userId), deletedDate: null },
      });

      const existingIds = exists.map((port) => port.portfolioId).sort();
      const inputIds = [...ids].sort();
      const isMatch =
        existingIds.length === inputIds.length &&
        existingIds.every((id, idx) => id === inputIds[idx]);

      if (!isMatch) {
        throw new BadRequestException(
          '포트폴리오 목록이 현재와 일치하지 않습니다.',
        );
      }

      const updatedPortfolios = exists.map((portfolio) => {
        const matched = dto.portfolios.find(
          (p) => p.portfolioId === portfolio.portfolioId,
        );
        return {
          ...portfolio,
          displayOrder: matched.displayOrder,
        };
      });

      await this.portfolioRepository.save(updatedPortfolios);

      return await this.findAllMe(user);
    } catch (error) {
      this.logger.error(error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        `포트폴리오 우선순위 수정 중 문제가 발생했습니다`,
      );
    }
  }
}
