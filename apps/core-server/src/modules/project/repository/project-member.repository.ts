// ** Typeorm Imports
import { Equal, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository, ProjectMemberSpot } from 'common-nestjs';

// ** Dto Imports
import ProjectMember from '../domain/project-member.entity';

@CustomRepository(ProjectMember)
export default class ProjectMemberRepository extends Repository<ProjectMember> {
  
  public async softDeleteEngineerWithUpdate(userId: number): Promise<void> {
    await this.update(
      { userId: Equal(userId), spot: ProjectMemberSpot.ENGINEER, isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }
}
