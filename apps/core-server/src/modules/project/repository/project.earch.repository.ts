// ** Typeorm Imports
import { In, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import ProjectSearchKeyword from '../domain/project.search.entity';

@CustomRepository(ProjectSearchKeyword)
export default class projectSearchKeywordRepository extends Repository<ProjectSearchKeyword> {}
