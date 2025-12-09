// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import EngineerController from './controller/engineer.controller';
import { ClientProxyModule } from '../proxy/proxy.module';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [],
  controllers: [EngineerController],
  providers: [],
})
export default class EngineerModule {}
