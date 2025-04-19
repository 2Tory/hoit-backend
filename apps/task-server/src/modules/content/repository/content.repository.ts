// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Content from '@/src/modules/content/domain/content.entity';

@CustomRepository(Content)
export default class ContentRepository extends Repository<Content> {}
