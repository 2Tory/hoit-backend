// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import History from '@/src/modules/history/domain/history.entity';

@CustomRepository(History)
export default class HistoryRepository extends Repository<History> {}
