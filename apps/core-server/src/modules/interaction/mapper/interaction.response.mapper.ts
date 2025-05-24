import { CareerResponseDto } from 'common-nestjs/libs/response/core/profile/career.response.dto';
// ** Dto, Enum, Entity Imports


import { plainToInstance } from 'class-transformer';
import Project from '../../project/domain/project.entity';
import { LikeProjectDto } from 'common-nestjs';

export class InteractionResponseMapper {

  public toLikeProjectDto(entities: Project[]): LikeProjectDto[]{
    return entities.map(entity => {
      const entityData = { ...entity,  ...entity.userId, };
      const project = plainToInstance(LikeProjectDto, entityData, {
        excludeExtraneousValues: true,
      });
      
      project.tags = entity.projectTags.map(tag => tag.tag)
      project.stacks = entity.projectStacks.map(stack => stack.stackId.stack)
      return project
    })
  }


}
