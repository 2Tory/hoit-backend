// ** Nest Imports
import { Module } from '@nestjs/common';

// ** Custom Module Imports
import UserModule from './user/user.module';
import AuthModule from './auth/auth.module';
import ProfileModule from './profile/profile.module';
import InteractionModule from './interaction/interaction.module';
import PortfolioModule from './portfolio/portfolio.module';
import ProjectModule from './project/project.module';
import SystemModule from './system/system.module';
import ChatModule from './chat/chat.module';
import EngineerModule from './engineer/engineer.module';
import AlarmModule from '@/src/modules/alarm/alarm.module';
import CommentModule from '@/src/modules/comment/comment.module';
import HistoryModule from '@/src/modules/history/history.module';
import IssueModule from '@/src/modules/issue/issue.module';
import TicketModule from '@/src/modules/ticket/ticket.module';
import TemplateModule from '@/src/modules/template/template.module';
import WbsModule from '@/src/modules/wbs/wbs.module';
import MentionModule from '@/src/modules/mention/mention.module';

@Module({
  imports: [
    UserModule,
    AuthModule,
    ProfileModule,
    InteractionModule,
    PortfolioModule,
    ProjectModule,
    SystemModule,
    ChatModule,
    EngineerModule,
    AlarmModule,
    CommentModule,
    CommentModule,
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
