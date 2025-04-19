// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import History from '@/src/modules/history/domain/history.entity';
import HistoryRepository from '@/src/modules/history/repository/history.repository';
import HistoryService from '@/src/modules/history/service/history.service';
import HistoryController from '@/src/modules/history/controller/history.controller';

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
