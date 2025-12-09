// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import AverageStayTime from '../domain/average.stay.time.entity';

@CustomRepository(AverageStayTime)
export default class AverageStayTimeRepository extends Repository<AverageStayTime> {}
