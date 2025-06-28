// ** Typeorm Imports
import { Equal, In, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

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
  public async findMakerProjects(userId: number): Promise<Project[]>{
    return await this.find({
      select: ['projectId', 'title'],
      where: {userId: Equal(userId), isDeleted: false}
    })
  }
}
