// ** Typeorm Imports
import { Equal, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Interested from '../domain/interested.entity';

@CustomRepository(Interested)
export default class InterestedRepository extends Repository<Interested> {
  public async softDeleteWithUpdate(profileId: number, interestedId?: number): Promise<void> {
    const whereCondition: any = { profileId: Equal(profileId), isDeleted: false };
    if (interestedId) whereCondition.interestedId = interestedId;
    await this.update(whereCondition, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }
}
