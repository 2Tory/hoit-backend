// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import ContentService from '@/src/modules/content/service/content.service';

// ** Swagger Imports
import { ApiTags } from '@nestjs/swagger';

// ** Utils Imports

// ** Response Imports

// ** Dto Imports

@ApiTags('')
@Controller({ path: '/', version: '1' })
export default class ContentController {
  constructor(private readonly contentService: ContentService) {}
}
