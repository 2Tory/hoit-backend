// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports

// ** Custom Module Imports
import DashboardController from './controller/dashboard.controller';
import DashboardService from './service/dashboard.service';
import ContentModule from '../content/content.module';
import { ClientProxyModule } from '../proxy/proxy.module';

@Module({
  imports: [
    forwardRef(() => ContentModule),
    forwardRef(() => ClientProxyModule),
  ],
  exports: [DashboardService],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export default class DashboardModule {}
