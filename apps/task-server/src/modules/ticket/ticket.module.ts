// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import TicketService from './service/ticket.service';
import TicketRepository from './repository/ticket.repository';
import TicketController from './controller/ticket.controller';
import Ticket from './domain/ticket.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Ticket]),
    TypeOrmExModule.forCustomRepository([TicketRepository]),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, TicketService],
  controllers: [TicketController],
  providers: [TicketService],
})
export default class TicketModule {}
