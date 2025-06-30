import { ApiProperty } from '@nestjs/swagger';

export class CommentGetDto {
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
}
