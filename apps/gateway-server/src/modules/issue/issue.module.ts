// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import IssueService from '@/src/modules/issue/service/issue.service';
import IssueController from '@/src/modules/issue/controller/issue.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [IssueService],
  controllers: [IssueController],
  providers: [IssueService],
})
export default class IssueModule {}
