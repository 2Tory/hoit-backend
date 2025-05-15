// ** Nest Imports
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR } from '@nestjs/core';

// ** Logger Config Imports
import { LoggerService } from 'common-nestjs';

// ** Utils Imports
import { ChatGateway } from './chat/gateway/chat.gateway';
import { ChatModule } from './chat/chat.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [`.env.${process.env.NODE_ENV}`],
    }),
    ChatModule,
  ],
  controllers: [],
  providers: [LoggerService],
})
export class AppModule {}
