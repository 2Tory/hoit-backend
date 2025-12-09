// ** Typeorm Imports
import { Equal, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import ProfileUrl from '../domain/profile-url.entity';

@CustomRepository(ProfileUrl)
export default class ProfileUrlRepository extends Repository<ProfileUrl> {
  public async softDeleteWithUpdate(profileId: number, profileUrlId?: number): Promise<void> {
    const whereCondition: any = { profileId: Equal(profileId), isDeleted: false };
    if (profileUrlId) whereCondition.profileUrlId = profileUrlId;
    await this.update(whereCondition, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }
}
