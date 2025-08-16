// ** Nest Imports
import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

// ** Swagger Imports
import {
  ApiBearerAuth,
  ApiBody,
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
  ProjectMemberCreateRequestDto,
  ProjectMemberListInternalResponseDto,
  ProjectMemberUpdateRequestDto,
  User,
} from 'common-nestjs';
import { ProjectUid } from '../../../global/decorators/project/project.uid.detorator';
import { ProjectUidGuard } from '../../../global/decorators/project/project.uid.guard';
import JwtAccessGuard from '../../auth/passport/auth.jwt-access.guard';

@ApiTags('Project')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@UseGuards(JwtAccessGuard)
@UseGuards(ProjectUidGuard)
@ApiBearerAuth('access-token')
@Controller({ path: '/project-member', version: '1' })
export default class ProjectMemberController {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  @ApiOperation({ summary: '내 프로젝트 정보 조회' })
  @Get('/')
  public async getMyProjectList(
    @GetUser() user: User,
  ): Promise<ProjectMemberListInternalResponseDto[]> {
    return await this.userServiceClient
      .send('project.find.my.project.list.internal', { user })
      .toPromise();
  }

  @ApiOperation({ summary: '프로젝트 멤버 리스트 조회' })
  @ApiResponse({ type: ProjectMemberListInternalResponseDto, isArray: true })
  @Get('/member')
  public async getMemberList(
    @GetUser() user: User,
    @ProjectUid() projectUid: string,
  ): Promise<ProjectMemberListInternalResponseDto[]> {
    return await this.userServiceClient
      .send('project.find.member.list.external', { user, projectUid })
      .toPromise();
  }

  @ApiOperation({ summary: '프로젝트 멤버 수정' })
  @ApiBody({ type: ProjectMemberUpdateRequestDto })
  @ApiQuery({ name: 'projectId', required: true, type: String })
  @Put('/')
  public async updateProjectMember(
    @GetUser() user: User,
    @Body() dto: ProjectMemberUpdateRequestDto,
  ): Promise<void> {
    return await this.userServiceClient
      .send('project.update.member.internal', { user, dto })
      .toPromise();
  }

  @ApiOperation({ summary: '프로젝트 멤버 삭제' })
  @Put('/delete/:memberId')
  public async deleteProjectMember(
    @GetUser() user: User,
    @Param('memberId') memberId: string,
  ): Promise<void> {
    return await this.userServiceClient
      .send('project.soft.delete.member.internal', { user, memberId })
      .toPromise();
  }

  @ApiOperation({ summary: '프로젝트 멤버 추가' })
  @ApiBody({ type: ProjectMemberCreateRequestDto })
  @Post('/')
  public async addProjectMember(
    @GetUser() user: User,
    @Body() dto: ProjectMemberCreateRequestDto,
  ): Promise<void> {
    return await this.userServiceClient
      .send('project.add.member.internal', { user, dto })
      .toPromise();
  }
}
