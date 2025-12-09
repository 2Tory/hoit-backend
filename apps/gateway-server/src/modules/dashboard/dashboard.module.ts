// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import DashboardController from './controller/dashboard.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [],
  controllers: [DashboardController],
  providers: [],
})
export default class DashboardModule {}
