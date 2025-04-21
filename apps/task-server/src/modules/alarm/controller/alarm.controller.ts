// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import AlarmService from '@/src/modules/alarm/service/alarm.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class AlarmController {
  constructor(private readonly alarmService: AlarmService) {}
}
