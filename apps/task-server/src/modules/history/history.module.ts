// ** Nest Imports
import { Module } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import History from './domain/history.entity';
import HistoryRepository from './repository/history.repository';
import HistoryService from './service/history.service';
import HistoryController from './controller/history.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([History]),
    TypeOrmExModule.forCustomRepository([HistoryRepository]),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, HistoryService],
  controllers: [HistoryController],
  providers: [HistoryService],
})
export default class HistoryModule {}
