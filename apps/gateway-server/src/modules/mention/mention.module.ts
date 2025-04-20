// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import MentionService from '@/src/modules/mention/service/mention.service';
import MentionController from '@/src/modules/mention/controller/mention.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [MentionService],
  controllers: [MentionController],
  providers: [MentionService],
})
export default class MentionModule {}
