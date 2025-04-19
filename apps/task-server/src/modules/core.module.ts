// ** Nest Imports
import { Module } from '@nestjs/common';

// ** Custom Module Imports
import AlarmModule from '@/src/modules/alarm/alarm.module';
import CommentModule from '@/src/modules/comment/comment.module';
import ContentModule from '@/src/modules/content/content.module';
import HistoryModule from '@/src/modules/history/history.module';
import IssueModule from '@/src/modules/issue/issue.module';
import MentionModule from '@/src/modules/mention/mention.module';
import TemplateModule from '@/src/modules/template/template.module';
import TicketModule from '@/src/modules/ticket/ticket.module';
import WbsModule from '@/src/modules/wbs/wbs.module';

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
  ],
  providers: [],
  exports: [],
  controllers: [],
})
export default class CoreModule {}
