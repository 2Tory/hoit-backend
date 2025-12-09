// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import SystemController from './controller/system.controller';
import { ClientProxyModule } from '../proxy/proxy.module';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [],
  controllers: [SystemController],
  providers: [],
})
export default class SystemModule {}
