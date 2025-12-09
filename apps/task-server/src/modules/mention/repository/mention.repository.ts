// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Mention from '../domain/mention.entity';

@CustomRepository(Mention)
export default class MentionRepository extends Repository<Mention> {}
