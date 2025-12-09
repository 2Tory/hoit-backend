// ** Dto, Enum, Entity Imports
import { plainToInstance } from 'class-transformer';
import {
  LikeProjectDto,
  RequestProfileBlockDto,
  RequestProfileLikeDto,
  RequestProjectBlockDto,
  RequestProjectLikeDto,
  TargetType,
} from 'common-nestjs';
import Like from '../domain/like.entity';
import Block from '../domain/block.entity';

export class InteractionMapper {
  public toEntityFromProfileLikeDto(
    userId: number,
    dto: RequestProfileLikeDto,
  ): Like {
    return plainToInstance(Like, {
      userId,
      targetId: dto.profileId,
      targetType: TargetType.PROFILE,
    });
  }

  public toEntityFromProfileBlockDto(
    userId: number,
    dto: RequestProfileBlockDto,
  ): Block {
    return plainToInstance(Block, {
      userId,
      targetId: dto.profileId,
      targetType: TargetType.PROFILE,
    });
  }

  public toEntityFromProjectLikeDto(
    userId: number,
    dto: RequestProjectLikeDto,
  ): Like {
    return plainToInstance(Like, {
      userId,
      targetId: dto.projectId,
      targetType: TargetType.PROJECT,
    });
  }

  public toEntityFromProjectBlockDto(
    userId: number,
    dto: RequestProjectBlockDto,
  ): Block {
    return plainToInstance(Block, {
      userId,
      targetId: dto.projectId,
      targetType: TargetType.PROJECT,
    });
  }
}
