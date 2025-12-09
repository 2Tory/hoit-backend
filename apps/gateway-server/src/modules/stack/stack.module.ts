// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import StackController from './controller/stack.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [],
  controllers: [StackController],
  providers: [],
})
export default class StackModule {}
