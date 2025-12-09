// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Swagger Imports
// ** Utils Imports
// ** Response Imports
import {
  AuthoritySaveRequestDto,
  AuthorityUpdateRequestDto,
  User,
} from 'common-nestjs';

// ** Module Imports
import AuthorityService from '../service/authority.service';

@Controller({ path: '/', version: '1' })
export default class AuthorityController {
  constructor(private readonly authorityService: AuthorityService) {}

  /**
   * 프로젝트 권한 템플릿 조회
   * @returns 권한 템플릿 목록
   */
  @MessagePattern('authority.find.template')
  public async findTemplate(): Promise<any> {
    return await this.authorityService.findTemplate();
  }

  /**
   * 권한 목록 조회
   * @param projectUid 프로젝트 UID
   * @returns 권한 목록
   */
  @MessagePattern('authority.find.all')
  public async getAuthorityList(@Payload() projectUid: string): Promise<any[]> {
    return await this.authorityService.getAuthorityList(projectUid);
  }

  /**
   * 권한 생성
   * @param request 권한 생성 요청 DTO
   */
  @MessagePattern('authority.save')
  public async createAuthority(
    @Payload()
    data: {
      user: User;
      request: AuthoritySaveRequestDto;
    },
  ): Promise<any> {
    return await this.authorityService.saveAuthority(data.user, data.request);
  }

  /**
   * 권한 수정
   * @param request 권한 수정 요청 DTO
   */
  @MessagePattern('authority.update')
  public async updateAuthority(
    @Payload() request: AuthorityUpdateRequestDto,
  ): Promise<any> {
    return await this.authorityService.updateAuthority(
      request.authorityId,
      request.level,
    );
  }
}
