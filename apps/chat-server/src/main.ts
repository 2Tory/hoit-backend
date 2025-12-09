// ** Nest Imports
import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';

// ** Custom Module Imports
import { AppModule } from './app.module';

// ** Logger Config Imports
import { LoggerService } from 'common-nestjs';

// ** Express Imports
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  // ** Server Container 생성
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
    snapshot: true,
  });

  const server = app.getHttpServer();
  server.keepAliveTimeout = 65 * 1000;
  server.headersTimeout = 66 * 1000;

  const configService = app.get(ConfigService);
  const NODE_ENV = configService.get('NODE_ENV');
  // ** Logger
  app.useLogger(app.get(LoggerService));

  // CORS 설정
  const corsOrigins = ['http://localhost:3002', 'https://mars-crew.shop'];
  app.enableCors({
    origin: NODE_ENV === 'production' ? corsOrigins : '*',
    methods: 'GET,POST,PUT,DELETE,PATCH,OPTIONS',
    credentials: true,
  });

  // ** Server ON Handler
  await app.listen(+configService.get('SERVER_PORT') || 8580);
}
bootstrap()
  .then((res) => {
    Logger.log(`CHAT SERVER START : ${process.env.SERVER_ENV}`);
  })
  .catch((error) => {
    console.error('CHAT SERVER START FAILED', error);
    Logger.error(`CHAT SERVER START FAILED : ${JSON.stringify(error)}`);
  });
