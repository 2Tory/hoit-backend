// ** Nest Imports
import {
  Body,
  Controller,
  Delete,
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
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

// ** Response Imports
import {
  CommonResponse,
  createServerExceptionResponse,
  createUnauthorizedResponse,
  GetUser,
  ProjectMemberCreateRequestDto,
  ProjectMemberListInternalResponseDto,
  ProjectMemberListResponseDto,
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

  @ApiOperation({ summary: '프로젝트 내 멤버 정보 조회' })
  @ApiResponse({ type: ProjectMemberListResponseDto })
  @Get('/')
  public async getMyProjectList(
    @GetUser() user: User,
    @ProjectUid() projectUid: string,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.find.my.project.list.internal', { user, projectUid })
      .toPromise();

    return CommonResponse.createResponse<ProjectMemberListResponseDto>({
      data,
      message: '프로젝트 내 멤버 정보 조회 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 멤버 리스트 조회' })
  @ApiResponse({ type: ProjectMemberListInternalResponseDto, isArray: true })
  @Get('/member')
  public async getMemberList(
    @GetUser() user: User,
    @ProjectUid() projectUid: string,
  ): Promise<any> {
    const data = await this.userServiceClient
      .send('project.find.member.list.external', { user, projectUid })
      .toPromise();

    return CommonResponse.createResponse({
      data,
      message: '프로젝트 멤버 리스트 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 멤버 수정' })
  @ApiBody({ type: ProjectMemberUpdateRequestDto })
  @Put('/')
  public async updateProjectMember(
    @GetUser() user: User,
    @Body() dto: ProjectMemberUpdateRequestDto,
  ): Promise<any> {
    await this.userServiceClient
      .send('project.update.member.internal', { user, dto })
      .toPromise();

    return CommonResponse.createResponseMessage({
      message: '프로젝트 멤버 수정 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 멤버 삭제' })
  @Delete('/:projectMemberId')
  public async deleteProjectMember(
    @GetUser() user: User,
    @Param('projectMemberId') memberId: string,
  ): Promise<any> {
    await this.userServiceClient
      .send('project.soft.delete.member.internal', { user, memberId })
      .toPromise();

    return CommonResponse.createResponseMessage({
      message: '프로젝트 멤버 삭제 성공',
      statusCode: 200,
    });
  }

  @ApiOperation({ summary: '프로젝트 멤버 추가' })
  @ApiBody({ type: ProjectMemberCreateRequestDto })
  @Post('/')
  public async addProjectMember(
    @GetUser() user: User,
    @ProjectUid() projectUid: string,
    @Body() dto: ProjectMemberCreateRequestDto,
  ): Promise<any> {
    await this.userServiceClient
      .send('project.add.member.internal', { user, projectUid, dto })
      .toPromise();

    return CommonResponse.createResponseMessage({
      message: '프로젝트 멤버 추가 성공',
      statusCode: 200,
    });
  }
}
