// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import ProfileController from './controller/profile.controller';
import { ClientProxyModule } from '../proxy/proxy.module';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [],
  controllers: [ProfileController],
  providers: [],
})
export default class ProfileModule {}
