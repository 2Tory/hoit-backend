// ** Nest Imports
import { Module } from '@nestjs/common';
import { ChatGateway } from './gateway/chat.gateway';
import { ClientProxyModule } from '../proxy/proxy.module';
import { WsJwtGuard } from './passport/ws-jwt.guard';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [ClientProxyModule, JwtModule],
  controllers: [],
  providers: [ChatGateway, WsJwtGuard],
  exports: [ChatGateway],
})
export class ChatModule {}
