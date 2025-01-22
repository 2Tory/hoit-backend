// ** Nest Imports
import { Module } from '@nestjs/common';

// ** Custom Module Imports
import AuthModule from './auth/auth.module';
import UserModule from './user/user.module';
import InternalModule from './internal/internal.module';
import RunnerModule from './runner/runner.module';

@Module({
  imports: [AuthModule, UserModule, InternalModule, RunnerModule],
  providers: [],
  exports: [],
  controllers: [],
})
export default class CoreModule {}
