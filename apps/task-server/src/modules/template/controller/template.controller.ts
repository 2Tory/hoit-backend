// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import TemplateService from '../service/template.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class TemplateController {
  constructor(private readonly templateService: TemplateService) {}
}
