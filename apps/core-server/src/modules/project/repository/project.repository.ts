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

  public async softDeleteWithUpdate(projectIds: number[], userId: number): Promise<void> {
    await this.update(
      { projectId: In(projectIds), userId: Equal(userId), isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }
  
  public async findMyProjectId(userId: number, projectId: number){
    return await this.findOne({
      where: {isDeleted: false, projectId, userId: Equal(userId)},
      select: ['projectId']
    })
  }
}
