// ** Typeorm Imports
import { In, Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import Project from "../domain/project.entity";

@CustomRepository(Project)
export default class ProjectRepository extends Repository<Project>{

  public async findByIds(ids: number[]): Promise<Project[]> {
    return await this.find({
      where: { projectId: In(ids), deletedDate: null },
      select: ['projectId', 'title', 'recruitmentPeriod'],
      relations: ['userId', 'projectTags', 'projectStacks.stackId'],
    });

  }
}