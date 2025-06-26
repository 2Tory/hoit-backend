// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import AuthorityRepository from '../repository/authority.repository';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class AuthorityService {
  constructor(private readonly authorityRepository: AuthorityRepository) {
  }

  private logger = new Logger(AuthorityService.name);

  /**
   * 권한 목록 조회
   * @param projectUid 프로젝트 UID
   * @returns 권한 목록
   */
  public async getAuthorityList(projectUid: string): Promise<any[]> {
    return await this.authorityRepository.find({
      where: { projectUid },
      order: { createdDate: 'DESC' },
    });
  }
  }
