// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import DashboardController from './controller/dashboard.controller';
import DashboardService from './service/dashboard.service';
import AverageStayTimeService from './service/average.stay.time.service';
import ContentModule from '../content/content.module';
import HistoryModule from '../history/history.module';
import { ClientProxyModule } from '../proxy/proxy.module';
import AverageStayTime from './domain/average.stay.time.entity';
import AverageStayTimeRepository from './repository/average.stay.time.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([AverageStayTime]),
    TypeOrmExModule.forCustomRepository([AverageStayTimeRepository]),
    forwardRef(() => ContentModule),
    forwardRef(() => HistoryModule),
    forwardRef(() => ClientProxyModule),
  ],
  exports: [DashboardService, AverageStayTimeService],
  controllers: [DashboardController],
  providers: [DashboardService, AverageStayTimeService],
})
export default class DashboardModule {}
