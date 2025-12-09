// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import TaskChart from '../domain/taskchart.entity';

@CustomRepository(TaskChart)
export default class TaskChartRepository extends Repository<TaskChart> {}
