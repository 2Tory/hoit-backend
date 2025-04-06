// ** Nest Imports
import { Module } from '@nestjs/common';

// ** Custom Module Imports
import UserModule from './user/user.module';
import AuthModule from './auth/auth.module';

@Module({
  imports: [UserModule, AuthModule],
  providers: [],
  exports: [],
  controllers: [],
})
export default class CoreModule {}
