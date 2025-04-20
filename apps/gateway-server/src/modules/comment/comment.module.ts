// ** Nest Imports
import { Module, forwardRef } from '@nestjs/common';

// ** Custom Module Imports
import { ClientProxyModule } from '../proxy/proxy.module';
import CommentService from '@/src/modules/comment/service/comment.service';
import CommentController from '@/src/modules/comment/controller/comment.controller';

@Module({
  imports: [forwardRef(() => ClientProxyModule)],
  exports: [CommentService],
  controllers: [CommentController],
  providers: [CommentService],
})
export default class CommentModule {}
