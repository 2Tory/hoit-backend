// ** Typeorm Imports
import { Repository } from 'typeorm';

// ** Custom Module Imports
import { CustomRepository } from 'common-nestjs';

// ** Dto Imports
import Comment from '@/src/modules/comment/domain/comment.entity';

@CustomRepository(Comment)
export default class CommentRepository extends Repository<Comment> {}
