// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

// ** Custom Module Imports
import ChatController from './controller/chat.controller';
import { ClientProxyModule } from '../proxy/proxy.module';
import ChatHandlerController from './controller/chat.handler.controller';

@Module({
  imports: [
    PassportModule,
    forwardRef(() => ClientProxyModule),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get('JWT_ACCESS_TOKEN_SECRET'),
        signOptions: {
          expiresIn: config.get('JWT_ACCESS_TOKEN_EXPIRATION_TIME'),
        },
      }),
    }),
  ],
  exports: [],
  controllers: [ChatController, ChatHandlerController],
  providers: [],
})
export default class ChatModule {}
