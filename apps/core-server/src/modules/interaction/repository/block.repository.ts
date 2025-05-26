// ** Typeorm Imports
import { Equal, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository, TargetType } from 'common-nestjs';

// ** Dto Imports
import Block from '../domain/block.entity';

@CustomRepository(Block)
export default class BlockRepository extends Repository<Block> {
  public async findAllByUserId(userId: number, targetType: TargetType): Promise<Block[]> {
    return await this.find({
      where: {
        userId: Equal(userId),
        targetType: targetType,
        deletedDate: null,
      },
      select: ['targetId'],
    });
  }

  public async findOneExisting(userId: number, targetId: number, targetType: TargetType): Promise<Block> {
      return this.findOne({
        where: { userId: Equal(userId), targetId, targetType, deletedDate: null },
        withDeleted: true,
      });
    }
}
