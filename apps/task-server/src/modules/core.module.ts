// ** Nest Imports
import { Module } from '@nestjs/common';

// ** Custom Module Imports
import CommentModule from './comment/comment.module';
import ContentModule from './content/content.module';
import HistoryModule from './history/history.module';
import IssueModule from './issue/issue.module';
import MentionModule from './mention/mention.module';
import TemplateModule from './template/template.module';
import TicketModule from './ticket/ticket.module';
import WbsModule from './wbs/wbs.module';
import AlarmModule from './alarm/alarm.module';
import AuthorityModule from './authority/authority.module';
import DashboardModule from './dashboard/dashboard.module';

@Module({
  imports: [
    AlarmModule,
    CommentModule,
    ContentModule,
    HistoryModule,
    IssueModule,
    MentionModule,
    TemplateModule,
    TicketModule,
    WbsModule,
    AuthorityModule,
    DashboardModule,
  ],
  providers: [],
  exports: [],
  controllers: [],
})
export default class CoreModule {}
