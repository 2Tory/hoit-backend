// ** Nest Imports
import { ForbiddenException, forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { DataSource, EntityManager, Equal } from 'typeorm';

// ** Custom Module Imports
import PortfolioImageRepository from '../repository/portfolio-image.repository';
import PortfolioPositionRepository from '../repository/portfolio-position.repository';
import PortfolioStackRepository from '../repository/portfolio-stack.repository';
import PortfolioUrlRepository from '../repository/portfolio-url.repository';
import PortfolioRepository from '../repository/portfolio.repository';
import Portfolio from '../domain/portfolio.entity';
import User from '../../user/domain/user.entity';
import { BadRequestException, InternalServerErrorException, NotFoundException, PortfolioListDto } from 'common-nestjs';
import PortfolioMapper from '../mapper/portfolio.mapper';
// ** Utils Imports

// ** Dto Imports
import { RequestPortfolioSaveDto } from 'common-nestjs';
import { RequestPortfolioUpdateDto } from 'common-nestjs';
import { RequestPortfolioDisplayOrderUpdateDto } from 'common-nestjs';
import { Transactional } from 'typeorm-transactional';
import UserService from '../../user/service/user.service';
import PortfolioResponseMapper from '../mapper/portfolio.response.mapper';


@Injectable()
export default class PortfolioService {
  constructor(
    private readonly portfolioImageRepository: PortfolioImageRepository,
    private readonly portfolioPositionRepository: PortfolioPositionRepository,
    private readonly portfolioStackRepository: PortfolioStackRepository,
    private readonly portfolioUrlRepository: PortfolioUrlRepository,
    private readonly portfolioRepository: PortfolioRepository,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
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
      for (const position of dto.positions) {
        const info = this.mapper.toEntityFromSavePortfolioPosition(
          portfolio,
          position,
        );
        await this.portfolioPositionRepository.save(info);
      }

      // 스택 저장
      for (const stack of dto.stacks) {
        const info = this.mapper.toEntityFromSavePortfolioStack(
          portfolio,
          stack,
        );
        await this.portfolioStackRepository.save(info);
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
      this.logger.error('에러 메시지', error.stack);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `포트폴리오 저장 중 문제가 발생했습니다: ${error.message || error}`,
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

      // 포지션 수정
      for (const position of dto.positions) {
        const info = this.mapper.toEntityFromUpdatePortfolioPosition(
          portfolio,
          position,
        );
        const isUpdate = !!info.portfolioPositionId;

        // 기존 엔티티 조회 (중복 확인 & 존재 여부 검증용)
        const exists = await this.portfolioPositionRepository.findOne({
          where: {
            portfolioId: Equal(portfolio.portfolioId),
            position: position.position,
            deletedDate: null,
          },
        });

        // 존재 여부 확인 (수정일 경우)
        if (isUpdate) {
          const current = await this.portfolioPositionRepository.findOne({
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
          await this.portfolioPositionRepository.softDelete(
            info.portfolioPositionId,
          );
          continue;
        }

        await this.portfolioPositionRepository.save(info);
      }

      // 스택 수정
      for (const stack of dto.stacks) {
        const info = this.mapper.toEntityFromUpdatePortfolioStack(
          portfolio,
          stack,
        );
        const isUpdate = !!info.portfolioStackId;

        // 기존 엔티티 조회 (중복 확인 & 존재 여부 검증용)
        const exists = await this.portfolioStackRepository.findOne({
          where: {
            portfolioId: Equal(portfolio.portfolioId),
            stack: stack.stack,
            deletedDate: null,
          },
        });

        // 존재 여부 확인 (수정일 경우)
        if (isUpdate) {
          const current = await this.portfolioStackRepository.findOne({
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
          await this.portfolioStackRepository.softDelete(info.portfolioStackId);
          continue;
        }

        await this.portfolioStackRepository.save(info);
      }

      // 이미지 수정
      for (const image of dto.portfolioImages ?? []) {
        const info = this.mapper.toEntityFromUpdatePortfolioImage(
          portfolio,
          image,
        );
        const isUpdate = !!info.portfolioImageId;

        if (isUpdate) {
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

          // 삭제 처리
          if (info.isDeleted) {
            await this.portfolioImageRepository.softDelete(
              info.portfolioImageId,
            );
            continue;
          }
        }

        await this.portfolioImageRepository.save(info);
      }

      // URL 수정
      for (const url of dto.urls ?? []) {
        const info = this.mapper.toEntityFromUpdatePortfolioUrl(portfolio, url);
        const isUpdate = !!info.portfolioUrlId;

        if (isUpdate) {
          const current = await this.portfolioUrlRepository.findOne({
            where: { portfolioUrlId: info.portfolioUrlId, deletedDate: null },
          });

          if (!current) {
            throw new NotFoundException('해당 URL 정보는 존재하지 않습니다.');
          }

          // 삭제 처리
          if (info.isDeleted) {
            await this.portfolioUrlRepository.softDelete(info.portfolioUrlId);
            continue;
          }
        }

        await this.portfolioUrlRepository.save(info);
      }

      return await this.findOne(user, portfolio.portfolioId);
    } catch (error) {
      this.logger.error('에러 메시지', error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        `포트폴리오 수정 중 문제가 발생했습니다: ${error.message || error}`,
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

      const displayOrder = exist.displayOrder;
      await this.portfolioRepository
        .createQueryBuilder()
        .update(Portfolio)
        .set({ displayOrder: () => 'displayOrder - 1' })
        .where('userId = :userId', { userId: user.userId })
        .andWhere('displayOrder > :displayOrder', { displayOrder })
        .execute();

      // 포트폴리오 삭제.
      return await this.portfolioRepository.softDelete(portfolioId);
    } catch (error) {
      this.logger.error('에러 메시지', error.stack);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `포트폴리오 삭제 중 문제가 발생했습니다: ${error.message || error}`,
      );
    }
  }

  /**
   * 포트폴리오 전체 조회
   * @description: 유저 포트폴리오 전체 정보를 조회합니다
   */
  public async findAllMe(user: User): Promise<PortfolioListDto> {
    const userInfo = await this.userService.findOneIsPortfolio(user.userId);
    const portfolioList = await await this.portfolioRepository.find({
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

    return this.responseMapper.toPortfolioListDto(userInfo, portfolioList);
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
        throw new BadRequestException('포트폴리오 목록이 현재와 일치하지 않습니다.');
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
      this.logger.error('에러 메시지', error.stack);
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        `포트폴리오 우선순위 수정 중 문제가 발생했습니다: ${
          error.message || error
        }`,
      );
    }
  }
}
