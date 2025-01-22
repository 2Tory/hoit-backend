// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export default class RunnerService {
  private logger = new Logger(RunnerService.name);

  constructor() {}
}
