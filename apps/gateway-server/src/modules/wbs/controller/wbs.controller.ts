// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import WbsService from '@/src/modules/wbs/service/wbs.service';

// ** Swagger Imports
import { ApiTags } from '@nestjs/swagger';

// ** Utils Imports

// ** Response Imports

// ** Dto Imports

@ApiTags('')
@Controller({ path: '/', version: '1' })
export default class WbsController {
  constructor(private readonly wbsService: WbsService) {}
}
