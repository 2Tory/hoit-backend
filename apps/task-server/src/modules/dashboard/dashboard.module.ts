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
import DelayHeatmap from './domain/delayheatmap.entity';
import TaskChart from './domain/taskchart.entity';
import DelayHeatmapRepository from './repository/delayheatmap.repository';
import TaskChartRepository from './repository/taskchart.repository';
import ContentRepository from '../content/repository/content.repository';
import TicketRepository from '../ticket/repository/ticket.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([AverageStayTime, DelayHeatmap, TaskChart]),
    TypeOrmExModule.forCustomRepository([
      AverageStayTimeRepository,
      DelayHeatmapRepository,
      TaskChartRepository,
      ContentRepository,
      TicketRepository,
    ]),
    forwardRef(() => ContentModule),
    forwardRef(() => HistoryModule),
    forwardRef(() => ClientProxyModule),
  ],
  exports: [
    DashboardService,
    AverageStayTimeService,
    TypeOrmExModule,
    TypeOrmModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService, AverageStayTimeService],
})
export default class DashboardModule {}
