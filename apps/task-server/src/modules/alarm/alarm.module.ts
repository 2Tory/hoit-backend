// ** Nest Imports
import { Module } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Alarm from './domain/alarm.entity';
import AdminAlarm from './domain/admin.alarm.entity';
import AlarmRepository from './repository/alarm.repository';
import AlarmService from './service/alarm.service';
import AlarmController from './controller/alarm.controller';
import AdminAlarmRepository from './repository/admin.alarm.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([Alarm, AdminAlarm]),
    TypeOrmExModule.forCustomRepository([
      AlarmRepository,
      AdminAlarmRepository,
    ]),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, AlarmService],
  controllers: [AlarmController],
  providers: [AlarmService],
})
export default class AlarmModule {}
