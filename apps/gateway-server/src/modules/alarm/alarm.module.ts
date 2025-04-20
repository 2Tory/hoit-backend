// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import AlarmService from '@/src/modules/alarm/service/alarm.service';
import AlarmController from '@/src/modules/alarm/controller/alarm.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [AlarmService],
  controllers: [AlarmController],
  providers: [AlarmService],
})
export default class AlarmModule {}
