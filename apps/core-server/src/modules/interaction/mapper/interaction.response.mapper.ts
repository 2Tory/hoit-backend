// ** Dto, Enum, Entity Imports


import { plainToInstance } from 'class-transformer';
import Project from '../../project/domain/project.entity';
import { BlockProfileDto, BlockProjectDto, LikeProfileDto, LikeProjectDto } from 'common-nestjs';
import Profile from '../../profile/domain/profile.entity';

export class InteractionResponseMapper {
  public toLikeProfileDto(entities: Profile[]): LikeProfileDto[] {
    return entities.map((entity) => {
      const entityData = { ...entity, ...entity.userId };
      const profile = plainToInstance(LikeProfileDto, entityData, {
        excludeExtraneousValues: true,
      });

      profile.stacks = entity.profileStacks.map((stack) => stack.stack.stack);
      return profile;
    });
  }
  public toBlockProfileDto(entities: Profile[]): BlockProfileDto[] {
    return entities.map((entity) => {
      const entityData = { ...entity, ...entity.userId };
      const profile = plainToInstance(BlockProfileDto, entityData, {
        excludeExtraneousValues: true,
      });

      profile.stacks = entity.profileStacks.map((stack) => stack.stack.stack);
      return profile;
    });
  }

  public toLikeProjectDto(entities: Project[]): LikeProjectDto[] {
    return entities.map((entity) => {
      const entityData = { ...entity, ...entity.userId };
      const project = plainToInstance(LikeProjectDto, entityData, {
        excludeExtraneousValues: true,
      });

      project.tags = entity.projectTags.map((tag) => tag.tag);
      project.stacks = entity.projectStacks.map((stack) => stack.stackId.stack);
      return project;
    });
  }

  public toBlockProjectDto(entities: Project[]): BlockProjectDto[] {
    return entities.map((entity) => {
      const entityData = { ...entity, ...entity.userId };
      const project = plainToInstance(BlockProjectDto, entityData, {
        excludeExtraneousValues: true,
      });

      project.tags = entity.projectTags.map((tag) => tag.tag);
      project.stacks = entity.projectStacks.map((stack) => stack.stackId.stack);
      return project;
    });
  }
}
