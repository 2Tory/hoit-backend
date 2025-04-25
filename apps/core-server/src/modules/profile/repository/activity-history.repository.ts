// ** Typeorm Imports
import { Repository } from "typeorm";

// ** Custom Module Imports
import { CustomRepository } from "common-nestjs";

// ** Dto Imports
import ActivityHistory from "../domain/activity-history.entity";

@CustomRepository(ActivityHistory)
export default class ActivityHistoryRepository extends Repository<ActivityHistory>{}