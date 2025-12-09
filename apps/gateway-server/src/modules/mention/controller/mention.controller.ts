// ** Nest Imports
import { Controller, Inject } from '@nestjs/common';

// ** Module Imports

// ** Swagger Imports
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { ClientProxy } from '@nestjs/microservices';

// ** Utils Imports

// ** Response Imports
import {
  createServerExceptionResponse,
  createUnauthorizedResponse,
} from 'common-nestjs';

// ** Dto Imports

@ApiTags('Mention')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/mention', version: '1' })
export default class MentionController {
  constructor(
    @Inject('TASK_SERVICE') private readonly taskServiceClient: ClientProxy,
  ) {}
}
