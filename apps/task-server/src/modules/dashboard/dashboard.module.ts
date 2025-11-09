// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import DashboardController from './controller/dashboard.controller';
import DashboardService from './service/dashboard.service';
import ContentModule from '../content/content.module';
import { ClientProxyModule } from '../proxy/proxy.module';
import DelayHeatmap from './domain/delayheatmap.entity';
import TaskChart from './domain/taskchart.entity';
import DelayHeatmapRepository from './repository/delayheatmap.repository';
import TaskChartRepository from './repository/taskchart.repository';
import ContentRepository from '../content/repository/content.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([DelayHeatmap, TaskChart]),
    TypeOrmExModule.forCustomRepository([
      DelayHeatmapRepository,
      TaskChartRepository,
      ContentRepository,
    ]),
    forwardRef(() => ContentModule),
    forwardRef(() => ClientProxyModule),
  ],
  exports: [DashboardService],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export default class DashboardModule {}
