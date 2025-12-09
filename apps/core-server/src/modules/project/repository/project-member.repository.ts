// ** Typeorm Imports
// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';
import { Equal, Repository } from 'typeorm';

// ** Dto Imports
import ProjectMember from '../domain/project-member.entity';

@CustomRepository(ProjectMember)
export default class ProjectMemberRepository extends Repository<ProjectMember> {
  public async findAllProjectMembers(
    projectId: number,
  ): Promise<ProjectMember[]> {
    return await this.find({
      where: { isDeleted: false, projectId: Equal(projectId) },
      relations: ['userId', 'userId.profileId', 'partId'],
    });
  }

  public async softDeleteEngineerWithUpdate(userId: number): Promise<void> {
    await this.update(
      { userId: Equal(userId), isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }

  public async findAllProjectMemberByProjectUid(
    projectId: number,
  ): Promise<ProjectMember[]> {
    return await this.find({
      where: { projectId: Equal(projectId), isDeleted: false },
      relations: ['userId', 'partId', 'projectId'],
    });
  }

  public async existsByUserIdAndProjectUid(
    userId: number,
    projectId: number,
  ): Promise<boolean> {
    const count = await this.count({
      where: {
        userId: Equal(userId),
        projectId: Equal(projectId),
        isDeleted: false,
      },
    });
    return count > 0;
  }
}
