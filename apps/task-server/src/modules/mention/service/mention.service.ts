// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import MentionRepository from '@/src/modules/mention/repository/mention.repository';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class MentionService {
  constructor(private readonly mentionRepository: MentionRepository) {}

  private logger = new Logger(MentionService.name);
}
