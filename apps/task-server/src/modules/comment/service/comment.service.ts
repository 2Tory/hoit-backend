// ** Nest Imports
import { Injectable, Logger } from '@nestjs/common';

// ** Custom Module Imports
import CommentRepository from '@/src/modules/comment/repository/comment.repository';

// ** Utils Imports

// ** Dto Imports

@Injectable()
export default class CommentService {
  constructor(private readonly commentRepository: CommentRepository) {}

  private logger = new Logger(CommentService.name);
}
