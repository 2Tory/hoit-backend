// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Wbs from '@/src/modules/wbs/domain/wbs.entity';

@CustomRepository(Wbs)
export default class WbsRepository extends Repository<Wbs> {}
