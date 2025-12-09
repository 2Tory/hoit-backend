// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Content from './domain/content.entity';
import ContentRepository from './repository/content.repository';
import ContentService from './service/content.service';
import ContentController from './controller/content.controller';
import AlarmModule from '../alarm/alarm.module';
import TicketModule from '../ticket/ticket.module';
import HistoryModule from '../history/history.module';
import IssueModule from '../issue/issue.module';
import { ClientProxyModule } from '../proxy/proxy.module';
import WbsModule from '../wbs/wbs.module';
import AuthorityModule from '../authority/authority.module';
import MentionModule from '../mention/mention.module';
import DashboardModule from '../dashboard/dashboard.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Content]),
    TypeOrmExModule.forCustomRepository([ContentRepository]),
    forwardRef(() => ClientProxyModule),
    forwardRef(() => WbsModule),
    forwardRef(() => AlarmModule),
    forwardRef(() => TicketModule),
    forwardRef(() => HistoryModule),
    forwardRef(() => IssueModule),
    forwardRef(() => AuthorityModule),
    forwardRef(() => MentionModule),
    forwardRef(() => DashboardModule),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, ContentService],
  controllers: [ContentController],
  providers: [ContentService],
})
export default class ContentModule {}
