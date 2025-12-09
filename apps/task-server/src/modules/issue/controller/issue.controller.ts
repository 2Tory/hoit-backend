// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import IssueService from '../service/issue.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class IssueController {
  constructor(private readonly issueService: IssueService) {}
}
