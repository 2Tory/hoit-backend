import { ContentPriorityEnum } from '../../../enum/content/content.priority.enum';
import { ContentLevelEnum } from '../../../enum/content/content.level.enum';
import { ApiProperty } from '@nestjs/swagger';

export class IssueCreateDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    description: 'WBS id',
    example: 1,
  })
  wbsId: number;

  @ApiProperty({
    description: '이슈 발생 업무 티켓 id',
    example: 1,
  })
  ticketId: number;

  @ApiProperty({
    description: '제목',
    example: '제목',
  })
  title: string;

  @ApiProperty({
    description: '내용',
    example: '내용',
  })
  detail: string | null;

  @ApiProperty({
    description: '담당자 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  workerUid: string | null;

  @ApiProperty({
    description: '담당자 이름',
    example: '담당자',
  })
  workerName: string | null;

  @ApiProperty({
    description: '중요도',
    example: ContentPriorityEnum.LOW,
  })
  priority: ContentPriorityEnum | null;

  @ApiProperty({
    description: '난이도',
    example: ContentLevelEnum.HARD,
  })
  level: ContentLevelEnum | null;

  @ApiProperty({
    description: '멘션 유저 uid',
    example: ['123e4567-e89b-12d3-a456-426614174000'],
  })
  mentionUserUids: string[] | null;
}
