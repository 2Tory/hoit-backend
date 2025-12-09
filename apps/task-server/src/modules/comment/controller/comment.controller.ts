// ** Nest Imports
import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

// ** Module Imports
import CommentService from '../service/comment.service';
import {
  CommentCreateDto,
  CommentGetDto,
  CommentDataDto,
  User,
} from 'common-nestjs';

// ** Swagger Imports

// ** Utils Imports

// ** Response Imports

@Controller({ path: '/', version: '1' })
export default class CommentController {
  constructor(private readonly commentService: CommentService) {}

  /**
   * 댓글 생성
   * @param data 댓글 생성 요청 DTO
   * @returns 댓글 생성 성공 여부
   */
  @MessagePattern('comment.create')
  public async create(
    @Payload() data: { user: User; dto: CommentCreateDto },
  ): Promise<CommentDataDto> {
    return this.commentService.createComment(data.user, data.dto);
  }

  /**
   * 댓글 목록 조회
   * @param data 댓글 목록 조회 요청 DTO
   * @returns 댓글 목록
   */
  @MessagePattern('comment.get.list')
  public async getList(
    @Payload() data: { user: User; dto: CommentGetDto },
  ): Promise<CommentDataDto> {
    return this.commentService.getCommentList(data.user, data.dto);
  }
}
