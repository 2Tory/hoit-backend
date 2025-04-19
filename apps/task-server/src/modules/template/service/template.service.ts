// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import TemplateRepository from '@/src/modules/template/repository/template.repository';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class TemplateService {
  constructor(private readonly templateRepository: TemplateRepository) {}

  private logger = new Logger(TemplateService.name);
}
