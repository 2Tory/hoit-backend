// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import ContentController from './controller/content.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [],
  controllers: [ContentController],
  providers: [],
})
export default class ContentModule {}
