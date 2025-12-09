// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Ticket from '../domain/ticket.entity';

@CustomRepository(Ticket)
export default class TicketRepository extends Repository<Ticket> {}
