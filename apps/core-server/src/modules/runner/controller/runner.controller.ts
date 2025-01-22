// ** Nest Imports
import { Controller, Get, Logger } from '@nestjs/common';

// ** Swagger Imports
import { ApiOperation, ApiTags } from '@nestjs/swagger';

// ** Custom Module Imports
import RunnerService from '../service/runner.service';
import { CommonResponse } from 'hoit-common';

@ApiTags('Runner')
@Controller({ path: '/runner', version: '1' })
export default class RunnerController {
  constructor(private readonly runnerService: RunnerService) {}

  @ApiOperation({ summary: 'Runner' })
  @Get('/')
  public async runner() {
    return CommonResponse.createResponseMessage({
      statusCode: 200,
      message: 'Success Runner',
    });
  }
}
