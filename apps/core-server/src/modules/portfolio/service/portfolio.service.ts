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

      // 포지션 수정 및 추가
      for (const position of dto.positions ?? []) {
        // 삭제 처리
        if (position.isDeleted && position.portfolioPositionId) {
          await this.portfolioPositionRepository.softDeleteWithUpdate(
            position.portfolioPositionId,
          );
          continue;
        }

        // portfolioPositionId가 있고 이미 존재하는 데이터면 수정, 아니면 추가
        const isUpdate =
          position.portfolioPositionId != null &&
          position.portfolioPositionId > 0;

        if (isUpdate) {
          // 기존 포지션 수정
          const current = await this.portfolioPositionRepository.findOne({
            where: {
              portfolioPositionId: position.portfolioPositionId,
              deletedDate: null,
            },
          });

          if (!current) {
            throw new NotFoundException(
              '해당 포지션 정보는 존재하지 않습니다.',
            );
          }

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

      // 스택 수정 및 추가
      for (const stack of dto.stacks ?? []) {
        // 삭제 처리
        if (stack.isDeleted) {
          if (stack.stackId) {
            // stackId가 있으면 해당 스택 삭제
            const existingPortfolioStack =
              await this.portfolioStackRepository.findOne({
                where: {
                  portfolioId: Equal(portfolio.portfolioId),
                  stack: Equal(stack.stackId),
                  deletedDate: null,
                },
              });
            if (existingPortfolioStack) {
              await this.portfolioStackRepository.softDeleteWithUpdate(
                existingPortfolioStack.portfolioStackId,
              );
            }
          } else if (stack.stack) {
            // stack 이름으로 찾아서 삭제
            const stackEntity = await this.stackService.findOrSaveStack(stack);
            const existingPortfolioStack =
              await this.portfolioStackRepository.findOne({
                where: {
                  portfolioId: Equal(portfolio.portfolioId),
                  stack: Equal(stackEntity.stackId),
                  deletedDate: null,
                },
              });
            if (existingPortfolioStack) {
              await this.portfolioStackRepository.softDeleteWithUpdate(
                existingPortfolioStack.portfolioStackId,
              );
            }
          }
          continue;
        }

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
          const stackInfo = this.mapper.toEntityFromUpdatePortfolioStack(
            portfolio,
            stackEntity,
            stack,
          );
          stackInfo.portfolioStackId = existingPortfolioStack.portfolioStackId;
          await this.portfolioStackRepository.save(stackInfo);
        } else {
          // 기존 스택이 없으면 새로 추가
          const stackInfo = this.mapper.toEntityFromSavePortfolioStack(
            portfolio,
            stackEntity,
          );
          await this.portfolioStackRepository.save(stackInfo);
        }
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

        const info = this.mapper.toEntityFromUpdatePortfolioImage(
          portfolio,
          image,
        );
        const isUpdate = !!info.portfolioImageId;

        if (isUpdate) {
          // 기존 이미지 수정
          const current = await this.portfolioImageRepository.findOne({
            where: {
              portfolioImageId: info.portfolioImageId,
              deletedDate: null,
            },
          });

          if (!current) {
            throw new NotFoundException(
              '해당 이미지 정보는 존재하지 않습니다.',
            );
          }
        } else {
          // 새로운 이미지 추가
          const imageInfo = this.mapper.toEntityFromSavePortfolioImage(
            portfolio,
            image,
          );
          await this.portfolioImageRepository.save(imageInfo);
          continue;
        }

        await this.portfolioImageRepository.save(info);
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

        const info = this.mapper.toEntityFromUpdatePortfolioUrl(portfolio, url);
        const isUpdate = !!info.portfolioUrlId;

        if (isUpdate) {
          // 기존 URL 수정
          const current = await this.portfolioUrlRepository.findOne({
            where: { portfolioUrlId: info.portfolioUrlId, deletedDate: null },
          });

          if (!current) {
            throw new NotFoundException('해당 URL 정보는 존재하지 않습니다.');
          }
        } else {
          // 새로운 URL 추가
          const urlInfo = this.mapper.toEntityFromSavePortfolioUrl(
            portfolio,
            url,
          );
          await this.portfolioUrlRepository.save(urlInfo);
          continue;
        }

        await this.portfolioUrlRepository.save(info);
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
