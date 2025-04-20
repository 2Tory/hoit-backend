// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import ContentService from '@/src/modules/content/service/content.service';
import ContentController from '@/src/modules/content/controller/content.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [ContentService],
  controllers: [ContentController],
  providers: [ContentService],
})
export default class ContentModule {}
