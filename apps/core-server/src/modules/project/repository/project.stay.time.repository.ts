// ** Typeorm Imports
import { CustomRepository } from 'common-nestjs';
import { Equal, Repository } from 'typeorm';

// ** Entity Imports
import ProjectStayTime from '../domain/project.stay.time.entity';

@CustomRepository(ProjectStayTime)
export default class ProjectStayTimeRepository extends Repository<ProjectStayTime> {}
