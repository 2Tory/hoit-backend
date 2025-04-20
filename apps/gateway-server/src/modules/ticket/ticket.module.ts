// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import TicketService from '@/src/modules/ticket/service/ticket.service';
import TicketController from '@/src/modules/ticket/controller/ticket.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [TicketService],
  controllers: [TicketController],
  providers: [TicketService],
})
export default class TicketModule {}
