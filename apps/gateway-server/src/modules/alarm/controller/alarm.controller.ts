// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import AlarmService from '@/src/modules/alarm/service/alarm.service';

// ** Swagger Imports
import { ApiTags } from '@nestjs/swagger';

// ** Utils Imports

// ** Response Imports

// ** Dto Imports

@ApiTags('')
@Controller({ path: '/', version: '1' })
export default class AlarmController {
  constructor(private readonly alarmService: AlarmService) {}
}
