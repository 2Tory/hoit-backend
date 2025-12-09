// ** Typeorm Imports
import { Equal, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Awards from '../domain/awards.entity';

@CustomRepository(Awards)
export default class AwardsRepository extends Repository<Awards> {
  public async softDeleteWithUpdate(profileId: number, awardsId?: number): Promise<void> {
    const whereCondition: any = { profileId: Equal(profileId), isDeleted: false };
    if (awardsId) whereCondition.awardsId = awardsId;
    await this.update(whereCondition, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }
}
