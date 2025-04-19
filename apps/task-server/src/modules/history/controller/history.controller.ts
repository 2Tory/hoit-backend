// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import HistoryService from '@/src/modules/history/service/history.service';

// ** Swagger Imports
import { ApiResponse, ApiTags } from '@nestjs/swagger';

// ** Utils Imports

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';

@ApiTags('')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/', version: '1' })
export default class HistoryController {
  constructor(private readonly historyService: HistoryService) {}
}
