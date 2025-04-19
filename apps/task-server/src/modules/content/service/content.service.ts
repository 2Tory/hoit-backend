// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import ContentRepository from '@/src/modules/content/repository/content.repository';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class ContentService {
  constructor(private readonly contentRepository: ContentRepository) {}

  private logger = new Logger(ContentService.name);
}
