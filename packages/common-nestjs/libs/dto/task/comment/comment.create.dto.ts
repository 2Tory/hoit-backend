import { ApiProperty } from '@nestjs/swagger';

export class CommentCreateDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    description: '업무 id',
    example: 1,
  })
  ticketId: number | null;

  @ApiProperty({
    description: '이슈 id',
    example: 1,
  })
  issueId: number | null;

  @ApiProperty({
    description: '댓글 내용',
    example: '댓글 내용',
  })
  detail: string;

  @ApiProperty({
    description: '멘션 유저 uid',
    example: ['123e4567-e89b-12d3-a456-426614174000'],
  })
  mentionUserUids: string[] | null;
}
