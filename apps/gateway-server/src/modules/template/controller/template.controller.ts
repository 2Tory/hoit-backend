// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import TemplateService from '@/src/modules/template/service/template.service';

// ** Swagger Imports
import { ApiTags } from '@nestjs/swagger';

// ** Utils Imports

// ** Response Imports

// ** Dto Imports

@ApiTags('')
@Controller({ path: '/', version: '1' })
export default class TemplateController {
  constructor(private readonly templateService: TemplateService) {}
}
