// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import TicketRepository from '@/src/modules/ticket/repository/ticket.repository';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class TicketService {
  constructor(private readonly ticketRepository: TicketRepository) {}

  private logger = new Logger(TicketService.name);
}
