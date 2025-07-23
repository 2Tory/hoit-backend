// ** Nest Imports
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { addTransactionalDataSource } from 'typeorm-transactional';

// ** Custom Module Imports
import CoreModule from './modules/core.module';
import { RedisModule } from '@liaoliaots/nestjs-redis';
import { TypeOrmExModule } from 'common-nestjs';
import { LoggerService } from 'common-nestjs';

// ** Utils Imports
import { BullModule } from '@nestjs/bull';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [`.env.${process.env.NODE_ENV}`],
    }),
    EventEmitterModule.forRoot(),
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: 'mysql',
        host: process.env.DB_HOST,
        port: +process.env.DB_PORT,
        username: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_DATABASE,
        //entities: ['src/modules/**/*.entity.ts'],
        entities: [
          process.env.NODE_ENV === 'development'
            ? 'src/modules/**/*.entity.ts'
            : 'dist/modules/**/*.entity.js',
        ],
        // TODO : 초기 테이블 셋팅 이후에 false로 변경
        synchronize: true,
        logging: true,
        logger: 'file',
        charset: 'utf8mb4_unicode_ci',
        timezone: '+09:00',
      }),
      async dataSourceFactory(option) {
        if (!option) throw new Error('Invalid options passed');

        return addTransactionalDataSource(new DataSource(option));
      },
    }),
    RedisModule.forRoot({
      readyLog: true,
      config: {
        host: process.env.REDIS_HOST,
        port: +process.env.REDIS_PORT,
      },
    }),
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST,
        port: +process.env.REDIS_PORT,
      },
    }),
    TypeOrmExModule,
    CoreModule,
  ],
  controllers: [],
  providers: [LoggerService],
})
export class AppModule {}
