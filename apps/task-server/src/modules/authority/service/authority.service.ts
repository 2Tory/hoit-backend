// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import AuthorityRepository from '../repository/authority.repository';

// ** Utils Imports

// ** Dto Imports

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
}
