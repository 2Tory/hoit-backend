// ** Typeorm Imports
import { Equal, Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Faq from '../domain/system.faq.entity';

@CustomRepository(Faq)
export default class FaqRepository extends Repository<Faq> {}
