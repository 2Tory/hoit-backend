// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Issue from '../domain/issue.entity';

@CustomRepository(Issue)
export default class IssueRepository extends Repository<Issue> {}
