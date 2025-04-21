// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import WbsController from '@/src/modules/wbs/controller/wbs.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [],
  controllers: [WbsController],
  providers: [],
})
export default class WbsModule {}
