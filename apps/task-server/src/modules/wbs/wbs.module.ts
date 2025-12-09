// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import WbsController from './controller/wbs.controller';
import WbsService from './service/wbs.service';
import WbsRepository from './repository/wbs.repository';
import Wbs from './domain/wbs.entity';
import Ticket from '../ticket/domain/ticket.entity';
import Content from '../content/domain/content.entity';
import History from '../history/domain/history.entity';
import { ClientProxyModule } from '../proxy/proxy.module';
import TicketModule from '../ticket/ticket.module';
import IssueModule from '../issue/issue.module';
import ContentModule from '../content/content.module';
import AuthorityModule from '../authority/authority.module';
import HistoryModule from '../history/history.module';
import TemplateModule from '../template/template.module';
import DashboardModule from '../dashboard/dashboard.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Wbs, Ticket, Content, History]),
    TypeOrmExModule.forCustomRepository([WbsRepository]),
    forwardRef(() => ClientProxyModule),
    forwardRef(() => ContentModule),
    forwardRef(() => IssueModule),
    forwardRef(() => TicketModule),
    forwardRef(() => AuthorityModule),
    forwardRef(() => HistoryModule),
    forwardRef(() => TemplateModule),
    forwardRef(() => DashboardModule),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, WbsService],
  controllers: [WbsController],
  providers: [WbsService],
})
export default class WbsModule {}
