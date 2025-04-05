// ** Nest Imports
import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';

// ** Custom Module Imports
import { AppModule } from './app.module';

// ** Logger Config Imports
import LoggerService from '@hoit/common/util/logger/logger.service';

// ** Express Imports
import { NestExpressApplication } from '@nestjs/platform-express';
import { initializeTransactionalContext } from 'typeorm-transactional';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  // ** TypeORM Transactional Context
  initializeTransactionalContext();

  // ** Server Container 생성
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
    snapshot: true,
  });

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: '127.0.0.1', // 또는 서비스가 실행되는 Docker 네트워크의 IP
      port: 8180,
    },
  });

  const server = app.getHttpServer();
  server.keepAliveTimeout = 65 * 1000;
  server.headersTimeout = 66 * 1000;

  const configService = app.get(ConfigService);

  // ** Logger
  app.useLogger(app.get(LoggerService));
  // ** Pipeline
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      // whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  // ** Server ON Handler
  await app.startAllMicroservices();
  await app.listen(configService.get('SERVER_PORT'));
}
bootstrap()
  .then((res) => {
    Logger.log(`CORE SERVER START : ${process.env.SERVER_ENV}`);
  })
  .catch((error) => {
    Logger.error(`CORE SERVER START FAILED : ${JSON.stringify(error)}`);
  });
