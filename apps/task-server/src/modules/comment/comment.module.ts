// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Comment from './domain/comment.entity';
import CommentRepository from './repository/comment.repository';
import CommentService from './service/comment.service';
import CommentController from './controller/comment.controller';
import TicketModule from '../ticket/ticket.module';
import IssueModule from '../issue/issue.module';
import ContentModule from '../content/content.module';
import MentionModule from '../mention/mention.module';
import AlarmModule from '../alarm/alarm.module';
import { ClientProxyModule } from '../proxy/proxy.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Comment]),
    TypeOrmExModule.forCustomRepository([CommentRepository]),
    forwardRef(() => ClientProxyModule),
    forwardRef(() => TicketModule),
    forwardRef(() => IssueModule),
    forwardRef(() => ContentModule),
    forwardRef(() => MentionModule),
    forwardRef(() => AlarmModule),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, CommentService],
  controllers: [CommentController],
  providers: [CommentService],
})
export default class CommentModule {}
