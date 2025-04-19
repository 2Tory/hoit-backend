// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import IssueRepository from '@/src/modules/issue/repository/issue.repository';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class IssueService {
  constructor(private readonly issueRepository: IssueRepository) {}

  private logger = new Logger(IssueService.name);
}
