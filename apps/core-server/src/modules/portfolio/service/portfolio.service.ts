// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';
import { DataSource, EntityManager, Equal } from 'typeorm';

// ** Custom Module Imports
import PortfolioImageRepository from '../repository/portfolio-image.repository';
import PortfolioPositionRepository from '../repository/portfolio-position.repository';
import PortfolioStackRepository from '../repository/portfolio-stack.repository';
import PortfolioUrlRepository from '../repository/portfolio-url.repository';
import PortfolioRepository from '../repository/portfolio.repository';
import PortfolioImage from '../domain/portfolio-image.entity';
import PortfolioPosition from '../domain/portfolio-position.entity';
import PortfolioStack from '../domain/portfolio-stack.entity';
import PortfolioUrl from '../domain/portfolio-url.entity';
import Portfolio from '../domain/portfolio.entity';
import User from '../../user/domain/user.entity';
import { RequestPortfolioSaveDto } from '../dto/portfolio.save.dto';
import { RequestPortfolioUpdateDto } from '../dto/portfolio.update.dto';
import { BadRequestException, NotFoundException } from 'common-nestjs';
import { RequestPortfolioDisplayOrderUpdateDto } from '../dto/portfolio.display.order.dto';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class PortfolioService {
  constructor(
    private readonly portfolioImageRepository: PortfolioImageRepository,
    private readonly portfolioPositionRepository: PortfolioPositionRepository,
    private readonly portfolioStackRepository: PortfolioStackRepository,
    private readonly portfolioUrlRepository: PortfolioUrlRepository,
    private readonly portfolioRepository: PortfolioRepository,
    private readonly dataSource: DataSource,
  ) {}

  private logger = new Logger(PortfolioService.name);

  /**
   * 트랜잭션 내에서 리포지토리들을 관리하기 위한 객체
   */
  private getRepositories(manager: EntityManager) {
    return {
      portfolioImageRepo: manager.getRepository(PortfolioImage),
      portfolioPositionRepo: manager.getRepository(PortfolioPosition),
      portfolioStackRepo: manager.getRepository(PortfolioStack),
      portfolioUrlRepo: manager.getRepository(PortfolioUrl),
      portfolioRepo: manager.getRepository(Portfolio),
    };
  }

  /**
   * 포트폴리오 저장
   * @description: 유저 포트폴리오 정보를 저장합니다
   */
  public async save(
    user: User,
    dto: RequestPortfolioSaveDto,
  ): Promise<Portfolio> {
    const portfolioId = await this.dataSource.transaction(async (manager) => {
      const {
        portfolioImageRepo,
        portfolioPositionRepo,
        portfolioStackRepo,
        portfolioUrlRepo,
        portfolioRepo,
      } = this.getRepositories(manager);

      const count = await portfolioRepo.count({
        where: { userId: Equal(user.userId) },
      });
      const port = dto.toEntity(user, count + 1);

      // 포트폴리오 저장
      const portfolio = await portfolioRepo.save(port);

      // 포지션 저장
      for (const position of dto.positions) {
        await portfolioPositionRepo.save(
          new PortfolioPosition({ portfolioId: portfolio, position }),
        );
      }

      // 스택 저장
      for (const stack of dto.stacks) {
        await portfolioStackRepo.save(
          new PortfolioStack({ portfolioId: portfolio, stack }),
        );
      }

      // 이미지 저장
      for (const image of dto.portfolioImages ?? []) {
        await portfolioImageRepo.save(image.toEntity(portfolio));
      }

      // url 저장
      for (const url of dto.urls ?? []) {
        await portfolioUrlRepo.save(url.toEntity(portfolio));
      }
      return portfolio.portfolioId;
    });
    return await this.findOne(user, portfolioId);
  }

  /**
   * 포트폴리오 수정
   * @description: 유저 포트폴리오 정보를 수정합니다.
   */
  public async update(
    user: User,
    dto: RequestPortfolioUpdateDto,
  ): Promise<Portfolio> {
    const exist = await this.portfolioRepository.findOneByPortfolioId(
      dto.portfolioId,
    );
    if (!exist) {
      throw new NotFoundException('해당 포트폴리오가 존재하지 않습니다.');
    }

    const portfolioId = await this.dataSource.transaction(async (manager) => {
      const {
        portfolioImageRepo,
        portfolioPositionRepo,
        portfolioStackRepo,
        portfolioUrlRepo,
        portfolioRepo,
      } = this.getRepositories(manager);

      // 포트폴리오 수정
      const portfolio = await portfolioRepo.save(dto.toEntity(user));

      // 포지션 수정
      for (const position of dto.positions) {
        const info = position.toEntity(portfolio);
        const isUpdate = !!info.portfolioPositionId;

        // 기존 엔티티 조회 (중복 확인 & 존재 여부 검증용)
        const exists = await portfolioPositionRepo.findOne({
          where: {
            portfolioId: Equal(portfolio.portfolioId),
            position: position.position,
            deletedDate: null,
          },
        });

        // 존재 여부 확인 (수정일 경우)
        if (isUpdate) {
          const current = await portfolioPositionRepo.findOne({
            where: {
              portfolioPositionId: info.portfolioPositionId,
              deletedDate: null,
            },
          });

          if (!current) {
            throw new NotFoundException(
              '해당 포지션 정보는 존재하지 않습니다.',
            );
          }

          // 중복 포지션명 존재 여부
          if (
            exists &&
            exists.portfolioPositionId !== info.portfolioPositionId
          ) {
            throw new BadRequestException(
              `이미 '${position.position}' 포지션이 존재합니다.`,
            );
          }
        }

        if (!isUpdate && exists) {
          info.portfolioPositionId = exists.portfolioPositionId;
        }

        // 삭제 처리
        if (info.portfolioPositionId && info.isDeleted) {
          await portfolioPositionRepo.softDelete(info.portfolioPositionId);
          continue;
        }

        await portfolioPositionRepo.save(info);
      }

      // 스택 수정
      for (const stack of dto.stacks) {
        const info = stack.toEntity(portfolio);
        const isUpdate = !!info.portfolioStackId;

        // 기존 엔티티 조회 (중복 확인 & 존재 여부 검증용)
        const exists = await portfolioStackRepo.findOne({
          where: {
            portfolioId: Equal(portfolio.portfolioId),
            stack: stack.stack,
            deletedDate: null,
          },
        });

        // 존재 여부 확인 (수정일 경우)
        if (isUpdate) {
          const current = await portfolioStackRepo.findOne({
            where: {
              portfolioStackId: info.portfolioStackId,
              deletedDate: null,
            },
          });

          if (!current) {
            throw new NotFoundException('해당 스택 정보는 존재하지 않습니다.');
          }

          // 중복 스택명 존재 여부
          if (exists && exists.portfolioStackId !== info.portfolioStackId) {
            throw new BadRequestException(
              `이미 '${stack.stack}' 스택이 존재합니다.`,
            );
          }
        }

        // 신규 추가 시, 기존 동일 스택명이 있으면 ID 재사용
        if (!isUpdate && exists) {
          info.portfolioStackId = exists.portfolioStackId;
        }

        // 삭제 처리
        if (info.portfolioStackId && info.isDeleted) {
          await portfolioStackRepo.softDelete(info.portfolioStackId);
          continue;
        }

        await portfolioStackRepo.save(new PortfolioStack(info));
      }

      // 이미지 수정
      for (const image of dto.portfolioImages ?? []) {
        const info = image.toEntity(portfolio);
        const isUpdate = !!info.portfolioImageId;

        if (isUpdate) {
          const current = await portfolioImageRepo.findOne({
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

          // 삭제 처리
          if (info.isDeleted) {
            await portfolioImageRepo.softDelete(info.portfolioImageId);
            continue;
          }
        }

        await portfolioImageRepo.save(info);
      }

      // URL 수정
      for (const url of dto.urls ?? []) {
        const info = url.toEntity(portfolio);
        const isUpdate = !!info.portfolioUrlId;

        if (isUpdate) {
          const current = await portfolioUrlRepo.findOne({
            where: { portfolioUrlId: info.portfolioUrlId, deletedDate: null },
          });

          if (!current) {
            throw new NotFoundException('해당 URL 정보는 존재하지 않습니다.');
          }

          // 삭제 처리
          if (info.isDeleted) {
            await portfolioUrlRepo.softDelete(info.portfolioUrlId);
            continue;
          }
        }

        await portfolioUrlRepo.save(info);
      }
      return portfolio.portfolioId;
    });
    return await this.findOne(user, portfolioId);
  }

  /**
   * 포트폴리오 soft 삭제
   * @description: 유저 포트폴리오 정보를 soft 삭제합니다
   */
  public async softDelete(user: User, portfolioId: number): Promise<any> {
    return await this.dataSource.transaction(async (manager) => {
      const { portfolioRepo } = this.getRepositories(manager);

      const exist = await portfolioRepo.findOne({where: {userId: Equal(user.userId), portfolioId, deletedDate: null}})

      if (!exist) throw new NotFoundException('해당 포트폴리오가 존재하지 않습니다.');

      const displayOrder = exist.displayOrder
      await portfolioRepo
        .createQueryBuilder()
        .update(Portfolio)
        .set({ displayOrder: () => 'displayOrder - 1' })
        .where('userId = :userId', { userId: user.userId })
        .andWhere('displayOrder > :displayOrder', { displayOrder })
        .execute();


      // 포트폴리오 삭제.
      await portfolioRepo.softDelete(portfolioId)


    });
  }

  /**
   * 포트폴리오 전체 조회
   * @description: 유저 포트폴리오 전체 정보를 조회합니다
   */
  public async findAll(user: User): Promise<Portfolio[]> {
    return await this.portfolioRepository.find({
      where: { userId: Equal(user.userId), deletedDate: null },
      relations: [
        'portfolioPositions',
        'portfolioStacks',
        'portfolioImages',
        'portfolioUrls',
      ],
      order: {
        displayOrder: 'ASC',
      },
    });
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

    return portfolio;
  }

  /**
   * 포트폴리오 우선순위 수정
   * @description: 유저 포트폴리오 리스트 우선순위를 수정합니다.
   */
  public async updateDisplayOrder(
    user: User,
    dto: RequestPortfolioDisplayOrderUpdateDto,
  ): Promise<Portfolio[]> {
    return await this.dataSource.transaction(async (manager) => {
      const { portfolioRepo } = this.getRepositories(manager);

      const ids = dto.portfolios.map((p) => p.portfolioId).sort();
      const setIds = [...new Set(ids)];

      // 포트폴리오 ID 중복 체크
      if (ids.length !== setIds.length) {
        throw new BadRequestException(
          '중복된 포트폴리오 ID가 포함되어 있습니다.',
        );
      }

      const orders = dto.portfolios.map((p) => p.displayOrder);
      const uniqueOrders = [...new Set(orders)];
      // 우선순위 중복 확인
      if (orders.length !== uniqueOrders.length) {
        throw new BadRequestException('중복된 우선순위가 있습니다.');
      }

      const exists = await portfolioRepo.find({
        where: { userId: Equal(user.userId), deletedDate: null },
      });

      const existingIds = exists.map((port) => port.portfolioId).sort();
      const isMatch =
        existingIds.length === ids.length &&
        existingIds.every((id, idx) => id === ids[idx]);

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

      await portfolioRepo.save(updatedPortfolios);

      return await this.findAll(user);
    });
  }
}
