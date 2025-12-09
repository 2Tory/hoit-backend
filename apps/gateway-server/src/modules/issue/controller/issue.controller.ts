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

@ApiTags('Issue')
@ApiResponse(createServerExceptionResponse())
@ApiResponse(createUnauthorizedResponse())
@Controller({ path: '/issue', version: '1' })
export default class IssueController {
  constructor(
    @Inject('TASK_SERVICE') private readonly taskServiceClient: ClientProxy,
  ) {}
}
