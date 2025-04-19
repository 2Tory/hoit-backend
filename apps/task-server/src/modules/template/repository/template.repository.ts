// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Template from '@/src/modules/template/domain/template.entity';

@CustomRepository(Template)
export default class TemplateRepository extends Repository<Template> {}
