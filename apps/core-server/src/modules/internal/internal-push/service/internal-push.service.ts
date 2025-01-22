// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export default class InternalPushService {
  private logger = new Logger(InternalPushService.name);
}
