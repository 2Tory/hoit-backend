// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Typeorm Imports
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmExModule } from 'common-nestjs';

// ** Custom Module Imports
import Comment from '@/src/modules/comment/domain/comment.entity';
import CommentRepository from '@/src/modules/comment/repository/comment.repository';
import CommentService from '@/src/modules/comment/service/comment.service';
import CommentController from '@/src/modules/comment/controller/comment.controller';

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
