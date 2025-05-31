// ** Typeorm Imports
import { Equal, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import ProfilePosition from '../domain/profile-position.entity';

@CustomRepository(ProfilePosition)
export default class ProfilePositionRepository extends Repository<ProfilePosition> {
  public async softDeleteWithUpdate(profileId: number, profilePositionId?: number): Promise<void> {
    const whereCondition: any = { profileId: Equal(profileId), isDeleted: false };
    if (profilePositionId) whereCondition.profilePositionId = profilePositionId;
    await this.update(whereCondition, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }
}
