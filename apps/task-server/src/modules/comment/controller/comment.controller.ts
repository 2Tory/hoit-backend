// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import CommentService from '../service/comment.service';
import {
  CommentCreateDto,
  CommentDto,
  CommentGetDto,
  User,
} from 'common-nestjs';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @MessagePattern('comment.create')
  public async create(
    @Payload() data: { user: User; dto: CommentCreateDto },
  ): Promise<CommentDto[]> {
    return this.commentService.createComment(data.user, data.dto);
  }

  @MessagePattern('comment.get.list')
  public async getList(
    @Payload() data: { user: User; dto: CommentGetDto },
  ): Promise<CommentDto[]> {
    return this.commentService.getCommentList(data.user, data.dto);
  }
}
