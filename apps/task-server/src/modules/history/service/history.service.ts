// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import HistoryRepository from '@/src/modules/history/repository/history.repository';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class HistoryService {
  constructor(private readonly historyRepository: HistoryRepository) {}

  private logger = new Logger(HistoryService.name);
}
