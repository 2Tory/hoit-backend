import { Equal } from 'typeorm';
// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';
import User from '../../user/domain/user.entity';

// ** Dto Imports
import Profile from '../domain/profile.entity';

@CustomRepository(Profile)
export default class ProfileRepository extends Repository<Profile> {
  public async findOneByUserId(user: User): Promise<Profile> {
    return await this.findOne({
      where: { userId: Equal(user.userId) },
      relations: [
        'userId',
        'profileStacks.stack',
        'awards',
        'certificates',
        'profileUrls',
        'profilePositions',
        'careers',
        'activityHistorys',
        'interesteds'
      ],
    });
  }
}
