// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import ChatController from './controller/chat.controller';
import { ClientProxyModule } from '../proxy/proxy.module';
import ChatHandlerController from './controller/chat.handler.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [],
  controllers: [ChatController, ChatHandlerController],
  providers: [],
})
export default class ChatModule {}
