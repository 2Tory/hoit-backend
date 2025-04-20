// ** Nest Imports
import { Controller } from '@nestjs/common';

// ** Module Imports
import CommentService from '@/src/modules/comment/service/comment.service';

// ** Swagger Imports
import { ApiTags } from '@nestjs/swagger';

// ** Utils Imports

// ** Response Imports

// ** Dto Imports

@ApiTags('')
@Controller({ path: '/', version: '1' })
export default class CommentController {
  constructor(private readonly commentService: CommentService) {}
}
