// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import HistoryService from '@/src/modules/history/service/history.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class HistoryController {
  constructor(private readonly historyService: HistoryService) {}
}
