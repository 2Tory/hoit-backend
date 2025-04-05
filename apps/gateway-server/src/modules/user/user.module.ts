// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import UserController from './controller/user.controller';
import UserService from './service/user.service';
import { ClientProxyModule } from '../proxy/proxy.module';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [UserService],
  controllers: [UserController],
  providers: [UserService],
})
export default class UserModule {}
