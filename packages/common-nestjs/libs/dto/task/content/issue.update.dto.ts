import { ApiProperty } from '@nestjs/swagger';
import { ContentPriorityEnum } from '../../../enum/content/content.priority.enum';
import { ContentLevelEnum } from '../../../enum/content/content.level.enum';
import { ContentStatusEnum } from '../../../enum/content/content.status.enum';

export class IssueUpdateDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    description: '이슈 id',
    example: 1,
  })
  issueId: number;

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
    description: '상태',
    example: ContentStatusEnum.IN_PROGRESS,
  })
  status: ContentStatusEnum | null;

  @ApiProperty({
    description: '멘션 유저 uid',
    example: ['123e4567-e89b-12d3-a456-426614174000'],
  })
  mentionUserUids: string[] | null;
}
