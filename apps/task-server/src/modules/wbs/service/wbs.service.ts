// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import WbsRepository from '@/src/modules/wbs/repository/wbs.repository';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class WbsService {
  constructor(private readonly wbsRepository: WbsRepository) {}

  private logger = new Logger(WbsService.name);
}
