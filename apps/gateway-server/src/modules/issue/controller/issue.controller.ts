// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import IssueService from '@/src/modules/issue/service/issue.service';

// ** Swagger Imports
import { ApiTags } from '@nestjs/swagger';

// ** Utils Imports

// ** Response Imports

// ** Dto Imports

@ApiTags('')
@Controller({ path: '/', version: '1' })
export default class IssueController {
  constructor(private readonly issueService: IssueService) {}
}
