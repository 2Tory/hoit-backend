// ** Nest Imports
import { Inject, Injectable, Logger } from '@nestjs/common';
import {
  ClientProxy,
  ClientProxyFactory,
  Transport,
} from '@nestjs/microservices';

// ** Custom Module Imports

// ** Utils Imports

// ** enum, dto, entity, types Imports

@Injectable()
export default class UserService {
  constructor(
    @Inject('USER_SERVICE') private readonly userServiceClient: ClientProxy,
  ) {}

  private logger = new Logger(UserService.name);

  public async login(): Promise<void> {
    return this.userServiceClient.send('login', {}).toPromise();
  }
}
