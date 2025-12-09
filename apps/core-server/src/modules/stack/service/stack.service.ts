// ** Nest Imports
import { ForbiddenException, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';

// ** Custom Module Imports
// ** Utils Imports

// ** Dto Imports
import {
  InternalServerErrorException,
  NotFoundException,
  RequestPortfolioStackSaveDto,
  RequestProfileStackSaveDto,
  User,
} from 'common-nestjs';
import { ILike } from 'typeorm';
import StackRepository from '../repository/stack.repository';
import { Transactional } from 'typeorm-transactional';
import Stack from '../domain/stack.entity';
import { RequestProjectStackSaveDto } from 'common-nestjs/libs/dto/core/project/project.stack.save.dto';

@Injectable()
export default class StackService {
  constructor(private readonly stackRepository: StackRepository) {}

  private logger = new Logger(StackService.name);

  /**
   * 프로젝트 기술 스택 조회
   */
  public async findAllStack(user: User, keyword?: string) {
    const stacks = await this.stackRepository.find({
      where: {
        stack: ILike(`%${keyword ?? ''}%`),
        isDeleted: false,
      },
      take: 10,
    });

    return stacks.map((s) => ({
      stackId: s.stackId,
      stack: s.stack,
    }));
  }

  @Transactional()
  public async save(stack: string): Promise<Stack> {
    try {
      const info = this.stackRepository.create({ stack });
      return await this.stackRepository.save(info);
    } catch (error) {
      this.logger.error(error.stack);
      throw new InternalServerErrorException(
        `스택을 저장 중 문제가 발생했습니다`,
      );
    }
  }

  /**
   * 스택 찾기 + 저장
   * @param dto RequestProfileStackSaveDto
   * @returns
   */
  @Transactional()
  public async findOrSaveStack(
    dto:
      | RequestProfileStackSaveDto
      | RequestPortfolioStackSaveDto
      | RequestProjectStackSaveDto,
  ): Promise<Stack> {
    const { stackId, stack } = dto;
    try {
      if (stackId) {
        const found = await this.stackRepository.findOne({
          where: { stackId, deletedDate: null },
        });
        if (!found) {
          // stackId가 존재하지 않으면 stack 이름으로 처리
          if (stack) {
            const existing = await this.stackRepository.findOne({
              where: { stack: stack.toLowerCase(), deletedDate: null },
            });
            if (existing) {
              return existing;
            }
            return await this.save(stack.toLowerCase());
          }
          throw new NotFoundException('해당 스택 ID는 존재하지 않습니다.');
        }
        return found;
      }
      if (!stack) {
        throw new NotFoundException(
          'stackId와 stack 중 하나는 반드시 존재해야 합니다.',
        );
      }
      const existing = await this.stackRepository.findOne({
        where: { stack: stack.toLowerCase(), deletedDate: null },
      });
      if (existing) {
        return existing;
      }
      return await this.save(stack.toLowerCase());
    } catch (error) {
      this.logger.error(`에러 메시지: ${error.message}`, error.stack);
      throw new InternalServerErrorException(
        `스택을 저장 중 문제가 발생했습니다`,
      );
    }
  }

  public async findSimilarStacks(keyword: string) {
    const stacks = await this.stackRepository.findSimilarStack(keyword);
    return stacks;
  }
}
