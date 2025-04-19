// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Alarm from '@/src/modules/alarm/domain/alarm.entity';

@CustomRepository(Alarm)
export default class AlarmRepository extends Repository<Alarm> {}
