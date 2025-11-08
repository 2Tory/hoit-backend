// ** Nest Imports
import { Injectable, Logger, NotFoundException } from '@nestjs/common';

// ** Custom Module Imports
import AuthorityRepository from '../repository/authority.repository';

// ** Utils Imports

// ** Dto Imports
import {
  AuthorityDto,
  AuthorityLevelEnum,
  AuthoritySaveRequestDto,
  BadRequestException,
} from 'common-nestjs';

@Injectable()
export default class AuthorityService {
  constructor(private readonly authorityRepository: AuthorityRepository) {}

  private logger = new Logger(AuthorityService.name);

  /**
   * 프로젝트 권한 템플릿 조회
   * @returns 권한 템플릿 목록
   */
  public async findTemplate(): Promise<any> {
    try {
      return await this.authorityRepository.find({
        where: { isTemplate: true },
        order: { createdDate: 'DESC' },
      });
    } catch (error) {
      this.logger.error('Error fetching authority templates', error);
      throw error;
    }
  }

  /**
   * 권한 목록 조회
   * @param projectUid 프로젝트 UID
   * @returns 권한 목록
   */
  public async getAuthorityList(projectUid: string): Promise<any[]> {
    return await this.authorityRepository.find({
      where: { projectUid, isTemplate: false },
      order: { createdDate: 'DESC' },
    });
  }

  /**
   * 권한 생성
   * @param request 권한 생성 요청 DTO
   */
  public async saveAuthority(
    request: AuthoritySaveRequestDto,
  ): Promise<AuthorityDto> {
    const existingAuthority = await this.authorityRepository.findOne({
      where: {
        projectUid: request.projectUid,
        isDeleted: false,
      },
    });

    if (existingAuthority) {
      throw new BadRequestException('해당 프로젝트의 권한이 이미 존재합니다.');
    }

    const save = await this.authorityRepository.save(
      this.authorityRepository.create({
        projectUid: request.projectUid,
        step: request.step,
        type: request.type,
        level: request.level,
        isTemplate: request.isTemplate,
        isDeleted: false,
      }),
    );

    return {
      authorityId: save.authorityId,
      projectUid: save.projectUid,
      step: save.step,
      type: save.type,
      level: save.level,
    };
  }

  /**
   * 권한 수정
   * @param authorityId 권한 ID
   * @param level 권한 레벨
   */
  public async updateAuthority(
    authorityId: number,
    level: AuthorityLevelEnum,
  ): Promise<any> {
    try {
      const authority = await this.authorityRepository.findOneBy({
        authorityId,
      });
      if (!authority) {
        throw new NotFoundException(
          `authority ID ${authorityId} 를 찾을 수 없습니다.`,
        );
      }
      authority.level = level;
      return await this.authorityRepository.save(authority);
    } catch (error) {
      this.logger.error(
        `Error updating authority with ID ${authorityId}`,
        error,
      );
      throw error;
    }
  }
}
