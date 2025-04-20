// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import TicketService from '@/src/modules/ticket/service/ticket.service';

// ** Swagger Imports
import { ApiTags } from '@nestjs/swagger';

// ** Utils Imports

// ** Response Imports

// ** Dto Imports

@ApiTags('')
@Controller({ path: '/', version: '1' })
export default class TicketController {
  constructor(private readonly ticketService: TicketService) {}
}
