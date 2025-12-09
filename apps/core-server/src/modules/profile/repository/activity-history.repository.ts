// ** Typeorm Imports
import { Equal, EqualOperator, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import ActivityHistory from '../domain/activity-history.entity';

@CustomRepository(ActivityHistory)
export default class ActivityHistoryRepository extends Repository<ActivityHistory> {
  public async softDeleteWithUpdate(profileId: number, activityId?: number): Promise<void> {
    const whereCondition: any = { profile: Equal(profileId), isDeleted: false };
    if (activityId) whereCondition.activityId = activityId;

    await this.update(whereCondition, {
      isDeleted: true,
      deletedDate: new Date(),
    });
  }
}
