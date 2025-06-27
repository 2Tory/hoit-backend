// ** Nest Imports
import { Controller, Get, Inject, Param, UseGuards } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
  GetUser,
  ProjectMemberListInternalResponseDto,
  User,
} from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

@ApiTags('Project')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@UseGuards(JwtAccessGuard)
@ApiBearerAuth('access-token')
@Controller({ path: '/project', version: '1' })
export default class ProjectController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: '프로젝트 멤버 리스트 조회' })
  @ApiQuery({ name: 'projectId', required: true, type: String })
  @ApiResponse({ type: ProjectMemberListInternalResponseDto, isArray: true })
  @Get('/:projectId/member')
  public async getMemberList(
    @GetUser() user: User,
    @Param('projectId') projectId: string,
  ): Promise<ProjectMemberListInternalResponseDto[]> {
    return await this.userServiceClient
      .send({ cmd: 'project.find.member.list.internal' }, { user, projectId })
      .toPromise();
  }


}
