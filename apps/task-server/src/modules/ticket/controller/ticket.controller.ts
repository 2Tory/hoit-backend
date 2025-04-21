// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import TicketService from '@/src/modules/ticket/service/ticket.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class TicketController {
  constructor(private readonly ticketService: TicketService) {}
}
