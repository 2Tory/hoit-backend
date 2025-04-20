// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import WbsService from '@/src/modules/wbs/service/wbs.service';
import WbsController from '@/src/modules/wbs/controller/wbs.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [WbsService],
  controllers: [WbsController],
  providers: [WbsService],
})
export default class WbsModule {}
