// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Alarm from '@/src/modules/alarm/domain/alarm.entity';
import AlarmRepository from '@/src/modules/alarm/repository/alarm.repository';
import AlarmService from '@/src/modules/alarm/service/alarm.service';
import AlarmController from '@/src/modules/alarm/controller/alarm.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Alarm]),
    TypeOrmExModule.forCustomRepository([AlarmRepository]),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, AlarmService],
  controllers: [AlarmController],
  providers: [AlarmService],
})
export default class AlarmModule {}
