import { Equal } from 'typeorm';
// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository, TargetType, User } from 'common-nestjs';

// ** Dto Imports
import Like from '../domain/like.entity';

@CustomRepository(Like)
export default class LikeRepository extends Repository<Like> {
  public async findAllByUserId(userId: number, targetType: TargetType): Promise<Like[]> {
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
}
