// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import MentionService from '@/src/modules/mention/service/mention.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class MentionController {
  constructor(private readonly mentionService: MentionService) {}
}
