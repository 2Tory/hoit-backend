// ** Nest Imports
import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';

// ** Custom Module Imports
import { AppModule } from './app.module';

// ** Swagger Config Imports
import swaggerConfig from './global/config/swaggerConfig';

// ** Logger Config Imports
import { LoggerService } from 'common-nestjs';

// ** Express Imports
import { NestExpressApplication } from '@nestjs/platform-express';
import { initializeTransactionalContext } from 'typeorm-transactional';
import { MsExceptionFilter } from './global/filter/MsExceptionFilter';
import { Transport } from '@nestjs/microservices';

async function bootstrap() {
  // ** TypeORM Transactional Context
  initializeTransactionalContext();

  // ** Server Container 생성
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
    snapshot: true,
  });

  const microservice = app.connectMicroservice({
    transport: Transport.TCP,
    options: {
      host: 'localhost',
      port: 8000
    }
  })
  await app.startAllMicroservices();

  const server = app.getHttpServer();
  server.keepAliveTimeout = 65 * 1000;
  server.headersTimeout = 66 * 1000;

  const configService = app.get(ConfigService);
  const NODE_ENV = configService.get('NODE_ENV');

  // ** Base URL
  app.setGlobalPrefix('api');

  // ** Nest Version
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // ** Filter
  app.useGlobalFilters(new MsExceptionFilter());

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

  // ** Cors Setting
  const corsOrigins = ['http://localhost:3002', 'https://mars-crew.shop'];
  app.enableCors({
    origin: NODE_ENV === 'production' ? corsOrigins : '*',
    methods: 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
    allowedHeaders: 'Authorization,Content-Type,X-Project-Uid',
    credentials: true,
  });

  // ** Swagger Setting
  if (['development', 'local', 'staging'].includes(NODE_ENV)) {
    swaggerConfig(app);
  }

  // ** Server ON Handler
  await app.listen(configService.get('SERVER_PORT'));
}
bootstrap()
  .then((res) => {
    Logger.log(`GATEWAY SERVER START : ${process.env.SERVER_ENV}`);
  })
  .catch((error) => {
    Logger.error(`GATEWAY SERVER START FAILED : ${JSON.stringify(error)}`);
  });
