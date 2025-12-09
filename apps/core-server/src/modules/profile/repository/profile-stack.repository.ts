// ** Typeorm Imports
import { Equal, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import ProfileStack from '../domain/profile-stack.entity';

@CustomRepository(ProfileStack)
export default class ProfileStackRepository extends Repository<ProfileStack> {
  public async softDeleteWithUpdate(profileId: number, profileStackId?: number): Promise<void> {
    const whereCondition: any = { profileId: Equal(profileId), isDeleted: false };
    if (profileStackId) whereCondition.profileStackId = profileStackId;
    await this.update(whereCondition, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }
}
