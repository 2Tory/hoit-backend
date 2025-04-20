// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import TemplateService from '@/src/modules/template/service/template.service';
import TemplateController from '@/src/modules/template/controller/template.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [TemplateService],
  controllers: [TemplateController],
  providers: [TemplateService],
})
export default class TemplateModule {}
