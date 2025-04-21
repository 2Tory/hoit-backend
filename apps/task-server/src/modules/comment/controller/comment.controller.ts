// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import CommentService from '@/src/modules/comment/service/comment.service';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class CommentController {
  constructor(private readonly commentService: CommentService) {}
}
