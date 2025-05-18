// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import ContentService from '../service/content.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class ContentController {
  constructor(private readonly contentService: ContentService) {}
}
