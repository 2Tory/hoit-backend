import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';

export class CommentMentionListDto {
  @ApiProperty({
    description: '멘션 유저 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  mentionUserUid: string;

  @ApiProperty({
    description: '멘션 유저 이름',
    example: '홍길동',
  })
  mentionUserName: string;
}

export class CommentDto {
  @ApiProperty({
    description: '댓글 id',
    example: 1,
  })
  commentId: number;

  @ApiProperty({
    description: '댓글 생성자 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  createrUid: string;

  @ApiProperty({
    description: '댓글 생성자 이름',
    example: '댓글 생성자',
  })
  createrName: string;

  @ApiProperty({
    description: '댓글 내용',
    example: '댓글 내용',
  })
  detail: string;

  @ApiProperty({
    description: '댓글 생성일',
    example: '2025-01-01 12:00:00',
  })
  createdDate: Date;

  @ApiProperty({
    description: '댓글 멘션 유저 목록',
    type: [CommentMentionListDto],
  })
  mentionUserList: CommentMentionListDto[];
}

export class CommentDataDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    description: '댓글 정보',
    type: [CommentDto],
  })
  commentList: CommentDto[] | null;
}

export class CommentGetOneResponseDto extends ResponseDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    description: '댓글 정보',
    type: [CommentDto],
  })
  commentList: CommentDto[] | null;
}
