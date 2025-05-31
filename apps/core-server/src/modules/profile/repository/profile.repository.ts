import { Equal, In } from 'typeorm';
// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';
import User from '../../user/domain/user.entity';

// ** Dto Imports
import Profile from '../domain/profile.entity';

@CustomRepository(Profile)
export default class ProfileRepository extends Repository<Profile> {
  public async findOneByUserId(userId: number): Promise<Profile> {
    return await this.findOne({
      where: { userId: Equal(userId), isDeleted: false },
      relations: [
        'userId',
        'profileStacks.stack',
        'awards',
        'certificates',
        'profileUrls',
        'profilePositions',
        'careers',
        'activityHistories',
        'interested',
      ],
    });
  }

  public async findByIds(ids: number[]): Promise<Profile[]> {
    return await this.find({
      where: { profileId: In(ids), isDeleted: false },
      select: ['profileId', 'profileTitle', 'status'],
      relations: ['userId', 'profileStacks.stack'],
    });
  }

  public async softDeleteWithUpdate(profileId: number): Promise<void> {
    await this.update(
      { profileId: Equal(profileId), isDeleted: false },
      { isDeleted: true, deletedDate: new Date() },
    );
  }
}
