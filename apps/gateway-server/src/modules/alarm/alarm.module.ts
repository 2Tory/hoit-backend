// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import AlarmController from './controller/alarm.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [],
  controllers: [AlarmController],
  providers: [],
})
export default class AlarmModule {}
