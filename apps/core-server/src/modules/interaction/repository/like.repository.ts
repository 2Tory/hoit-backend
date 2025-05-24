import { Equal } from 'typeorm';
// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository, TargetType, User } from 'common-nestjs';

// ** Dto Imports
import Like from '../domain/like.entity';

@CustomRepository(Like)
export default class LikeRepository extends Repository<Like> {
  public async findLikeProjectByUserId(userId: number): Promise<Like[]> {
    return await this.find({
      where: {
        userId: Equal(userId),
        targetType: TargetType.PROJECT,
        deletedDate: null,
      },
      select: ['targetId'],
    });
  }
}
