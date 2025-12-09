// ** Typeorm Imports
import { Repository, Equal, In } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository, TargetType } from 'common-nestjs';

// ** Dto Imports
import Like from '../domain/like.entity';

@CustomRepository(Like)
export default class LikeRepository extends Repository<Like> {
  public async findAllByUserId(
    userId: number,
    targetType: TargetType,
  ): Promise<Like[]> {
    return await this.find({
      where: {
        userId: Equal(userId),
        targetType: targetType,
        deletedDate: null,
      },
      select: ['targetId'],
    });
  }

  public async findOneExisting(
    userId: number,
    targetId: number,
    targetType: TargetType,
  ): Promise<Like> {
    return this.findOne({
      where: { userId: Equal(userId), targetId, targetType, deletedDate: null },
      withDeleted: true,
    });
  }

  public async softDeleteMyLikesWithUpdate(userId: number): Promise<void> {
    await this.update(
      { userId: Equal(userId), isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }

  public async softDeleteIncomingLikesWithUpdate(profileId: number, projectIds: number[]): Promise<void> {

    await this.update(
      {targetId: profileId, targetType: TargetType.PROFILE, isDeleted: false}, 
      {isDeleted: true, deletedDate: new Date()}
    )
    if(projectIds && projectIds.length > 0)
    await this.update(
      {targetId: In(projectIds), targetType: TargetType.PROJECT, isDeleted: false},
      {isDeleted: true, deletedDate: new Date()}
    )
  }
}
