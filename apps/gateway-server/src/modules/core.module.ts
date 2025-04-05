// ** Nest Imports
import { Module } from '@nestjs/common';

// ** Custom Module Imports
import UserModule from './user/user.module';

@Module({
  imports: [UserModule],
  providers: [],
  exports: [],
  controllers: [],
})
export default class CoreModule {}
