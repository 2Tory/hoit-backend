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

@Module({
  imports: [
    TypeOrmModule.forFeature([Comment]),
    TypeOrmExModule.forCustomRepository([CommentRepository]),
  ],
  exports: [TypeOrmExModule, TypeOrmModule, CommentService],
  controllers: [CommentController],
  providers: [CommentService],
})
export default class CommentModule {}
