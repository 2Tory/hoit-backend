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
export default class TemplateService {
  constructor(
    @Inject('TASK_SERVICE') private readonly taskServiceClient: ClientProxy,
  ) {}
}
