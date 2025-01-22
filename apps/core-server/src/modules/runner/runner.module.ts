import { Module } from '@nestjs/common';
import RunnerController from './controller/runner.controller';
import RunnerService from './service/runner.service';

@Module({
  imports: [],
  controllers: [RunnerController],
  providers: [RunnerService],
})
export default class RunnerModule {}
