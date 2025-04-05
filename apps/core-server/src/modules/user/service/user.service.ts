// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export default class UserService {
  constructor() {}

  private logger = new Logger(UserService.name);
}
