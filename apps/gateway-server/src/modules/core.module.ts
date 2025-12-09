// ** Nest Imports
import { Module } from '@nestjs/common';

// ** Custom Module Imports
import UserModule from './user/user.module';
import AuthModule from './auth/auth.module';
import AuthorityModule from './authority/authority.module';
import ProfileModule from './profile/profile.module';
import InteractionModule from './interaction/interaction.module';
import PortfolioModule from './portfolio/portfolio.module';
import ProjectModule from './project/project.module';
import SystemModule from './system/system.module';
import ChatModule from './chat/chat.module';
import EngineerModule from './engineer/engineer.module';
import AlarmModule from './alarm/alarm.module';
import CommentModule from './comment/comment.module';
import HistoryModule from './history/history.module';
import IssueModule from './issue/issue.module';
import TicketModule from './ticket/ticket.module';
import TemplateModule from './template/template.module';
import WbsModule from './wbs/wbs.module';
import MentionModule from './mention/mention.module';
import StackModule from './stack/stack.module';
import ContentModule from './content/content.module';
import DashboardModule from './dashboard/dashboard.module';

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
    StackModule,
    AlarmModule,
    ContentModule,
    CommentModule,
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
