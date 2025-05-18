// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import AlarmRepository from '../repository/alarm.repository';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class AlarmService {
  constructor(private readonly alarmRepository: AlarmRepository) {}

  private logger = new Logger(AlarmService.name);
}
