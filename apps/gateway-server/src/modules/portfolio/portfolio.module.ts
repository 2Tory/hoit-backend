// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import PortfolioController from './controller/portfolio.controller';
import { ClientProxyModule } from '../proxy/proxy.module';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [],
  controllers: [PortfolioController],
  providers: [],
})
export default class PortfolioModule {}
