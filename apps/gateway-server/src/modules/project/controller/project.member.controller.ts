// ** Nest Imports
import {
  Body,
  Controller,
  Get,
  Inject,
  Param, Post,
  Put,
  UseGuards,
} from '@nestjs/common';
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
  ProjectMemberUpdateRequestDto,
  User,
} from 'common-nestjs';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

@ApiTags('Project')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@UseGuards(JwtAccessGuard)
@ApiBearerAuth('access-token')
@Controller({ path: '/project-member', version: '1' })
export default class ProjectMemberController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: '내 프로젝트 정보 조회'})
  @Get('/')
  public async getMyProjectList(
    @GetUser() user: User,
  ): Promise<ProjectMemberListInternalResponseDto[]> {
    return await this.userServiceClient
      .send({ cmd: 'project.find.my.project.list.internal' }, { user })
      .toPromise();
  }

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

  @ApiOperation({ summary: '프로젝트 멤버 수정' })
  @ApiQuery({ name: 'projectId', required: true, type: String })
  @Put('/')
  public async updateProjectMember(
    @GetUser() user: User,
    @Body() dto: ProjectMemberUpdateRequestDto,
  ): Promise<void> {
    return await this.userServiceClient
      .send({ cmd: 'project.update.member.internal' }, { user, dto })
      .toPromise();
  }

  @ApiOperation({ summary: '프로젝트 멤버 삭제' })
  @Put('/delete/:memberId')
  public async deleteProjectMember(
    @GetUser() user: User,
    @Param('memberId') memberId: string,
  ): Promise<void> {
    return await this.userServiceClient
      .send({ cmd: 'project.soft.delete.member.internal' }, { user, memberId })
      .toPromise();
  }

  @ApiOperation({ summary: '프로젝트 멤버 추가' })
  @Post('/')
  public async addProjectMember(
    @GetUser() user: User,
    @Body() dto: ProjectMemberUpdateRequestDto,
  ): Promise<void> {
    return await this.userServiceClient
      .send({ cmd: 'project.add.member.internal' }, { user, dto })
      .toPromise();
  }
}
