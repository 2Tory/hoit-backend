// ** Typeorm Imports
import { Equal, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Career from '../domain/career.entity';

@CustomRepository(Career)
export default class CareerRepository extends Repository<Career> {
  public async softDeleteWithUpdate(profileId: number, careerId?: number): Promise<void> {
    const whereCondition: any = { profile: Equal(profileId), isDeleted: false };
    if (careerId) whereCondition.careerId = careerId;
    await this.update(whereCondition, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }
}
