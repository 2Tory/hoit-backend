// ** Typeorm Imports
import { Equal, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository, ProjectMemberSpot } from 'common-nestjs';

// ** Dto Imports
import ProjectMember from '../domain/project-member.entity';

@CustomRepository(ProjectMember)
export default class ProjectMemberRepository extends Repository<ProjectMember> {
  public async findAllProjectMembers(
    projectId: number,
  ): Promise<ProjectMember[]> {
    return await this.find({
      where: { isDeleted: false, projectId: Equal(projectId) },
      relations: ['userId', 'partId'],
    });
  }
  public async softDeleteEngineerWithUpdate(userId: number): Promise<void> {
    await this.update(
      { userId: Equal(userId), isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }

  public async findAllProjectMemberByUserId(
    userId: number,
  ): Promise<ProjectMember[]> {
    return await this.find({
      where: { userId: Equal(userId), isDeleted: false },
      relations: ['userId', 'partId'],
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
