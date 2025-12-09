// ** Typeorm Imports
// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';
import { Equal, In, Repository } from 'typeorm';

// ** Dto Imports
import Project from '../domain/project.entity';

@CustomRepository(Project)
export default class ProjectRepository extends Repository<Project> {
  public async findByIds(ids: number[]): Promise<Project[]> {
    return await this.find({
      where: { projectId: In(ids), deletedDate: null },
      select: ['projectId', 'title', 'recruitmentPeriod'],
      relations: ['userId', 'projectTags', 'projectStacks.stackId'],
    });
  }

  public async softDeleteWithUpdate(
    projectIds: number[],
    userId: number,
  ): Promise<void> {
    await this.update(
      { projectId: In(projectIds), userId: Equal(userId), isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }

  public async findMyProjectId(userId: number, projectId: number) {
    return await this.findOne({
      where: { isDeleted: false, projectId, userId: Equal(userId) },
      select: ['projectId'],
    });
  }

  /**
   * 프로젝트 조회
   */
  public async findProjectByProjectUid(
    userId: string,
    projectUid: string,
  ): Promise<Project> {
    return await this.createQueryBuilder('project')
      .leftJoinAndSelect(
        'project.projectMembers',
        'projectMember',
        'projectMember.userId = :userId',
        { userId: userId as any },
      )
      .leftJoinAndSelect('projectMember.userId', 'user')
      .leftJoinAndSelect('projectMember.partId', 'part')
      .where('project.projectUid = :projectUid', {
        projectUid: projectUid,
      })
      .andWhere('project.isDeleted = false')
      .getOne();
  }

  public async findAllByProjectMember(
    userId: number,
  ): Promise<Project[]> {
    return await this.find({
      where: {
        isDeleted: false,
        projectMembers: { userId: Equal(userId) },
      },
      relations: [
        'projectMembers',
        'projectMembers.userId',
        'projectMembers.partId',
      ],
    });
  }

  /**
   * 프로젝트 멤버 리스트 조회
   */
  public async findProjectMemberList(projectUid: string): Promise<Project[]> {
    return await this.createQueryBuilder('project')
      .leftJoinAndSelect('project.projectMembers', 'projectMember')
      .leftJoinAndSelect('projectMember.userId', 'user')
      .leftJoinAndSelect('projectMember.partId', 'part')
      .where('project.projectUid = :projectUid', {
        projectUid: projectUid,
      })
      .andWhere('project.isDeleted = false')
      .getMany();
  }

  /**
   * 프로젝트 멤버 여부, 역할 확인
   */
  public async findOneWithMemberRole(
    userId: string,
    projectUid: string,
    memberUid: string,
  ): Promise<Project> {
    return await this.createQueryBuilder('project')
      .leftJoinAndSelect(
        'project.projectMembers',
        'projectMember',
        'projectMember.userId = :userId AND projectMember.projectMemberUid = :projectMemberUid',
        { userId: userId as any, projectMemberUid: memberUid },
      )
      .leftJoinAndSelect('projectMember.userId', 'userId')
      .leftJoinAndSelect('projectMember.partId', 'partId')
      .where('project.projectUid = :projectUid', {
        projectUid: projectUid,
      })
      .andWhere('project.isDeleted = false')
      .getOne();
  }

  /**
   * 메이커 프로젝트 조회
   */
  public async findMakerProjects(userId: number): Promise<Project[]> {
    return await this.find({
      select: ['projectId', 'title'],
      where: { userId: Equal(userId), isDeleted: false },
    });
  }

  /**
   * 매칭 프로젝트 리스트 조회
   */
  public async findMatchingProjectLists(userId: number): Promise<Project[]> {
    return await this.createQueryBuilder('project')
      .select([
        'project.projectId',
        'project.title',
        'project.status',
        'project.isDeleted',
        'project.education',
      ]) // 프로젝트 기본 정보
      .leftJoinAndSelect('project.projectStacks', 'projectStack') // 프로젝트 스택 이름
      .leftJoin('projectStack.stackId', 'stack')
      .addSelect(['stack.stackId', 'stack.stack'])
      .leftJoinAndSelect('project.engineerProposals', 'proposal') // 엔지니어 제안자 정보 가져오기
      .leftJoinAndSelect('proposal.partId', 'proposalPart')
      .leftJoinAndSelect('proposal.userId', 'proposalUser')
      .leftJoinAndSelect('proposalUser.profileId', 'proposalProfile')
      .leftJoin('proposalProfile.profileStacks', 'proposalProfileStacks')
      .addSelect([
        'proposalProfileStacks.profileStackId',
        'proposalProfileStacks.level',
      ])
      .leftJoin('proposalProfileStacks.stack', 'proposalPStack')
      .addSelect(['proposalPStack.stackId', 'proposalPStack.stack'])
      .leftJoin('proposalProfile.profilePositions', 'proposalPositions')
      .addSelect(['proposalPositions.position'])
      .leftJoinAndSelect('proposalProfile.careers', 'proposalCareers')
      .leftJoinAndSelect('project.engineerSupports', 'support')
      .leftJoinAndSelect('support.partId', 'supportPart')
      .leftJoinAndSelect('support.userId', 'supportUser')
      .leftJoinAndSelect('supportUser.profileId', 'supportProfile')
      .leftJoin('supportProfile.profileStacks', 'supportProfileStacks')
      .addSelect([
        'supportProfileStacks.profileStackId',
        'supportProfileStacks.level',
      ])
      .leftJoin('supportProfileStacks.stack', 'supportPStack')
      .addSelect(['supportPStack.stackId', 'supportPStack.stack'])
      .leftJoin('supportProfile.profilePositions', 'supportPositions')
      .addSelect(['supportPositions.position'])
      .leftJoinAndSelect('supportProfile.careers', 'supportCareers')
      .leftJoinAndSelect('project.projectMembers', 'member')
      .leftJoinAndSelect('member.partId', 'memberPart')
      .leftJoinAndSelect('member.userId', 'memberUser')
      .leftJoinAndSelect('memberUser.profileId', 'memberProfile')
      .where('project.userId = :userId', { userId: userId })
      .andWhere('project.isDeleted = false')
      .getMany();
  }
}
