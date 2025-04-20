// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import HistoryService from '@/src/modules/history/service/history.service';
import HistoryController from '@/src/modules/history/controller/history.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [HistoryService],
  controllers: [HistoryController],
  providers: [HistoryService],
})
export default class HistoryModule {}
