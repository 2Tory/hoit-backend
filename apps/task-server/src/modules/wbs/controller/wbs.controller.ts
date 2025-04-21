// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import WbsService from '../service/wbs.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class WbsController {
  constructor(private readonly Service: WbsService) {}
}
