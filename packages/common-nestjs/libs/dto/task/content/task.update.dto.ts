import { ContentPriorityEnum } from '../../../enum/content/content.priority.enum';
import { ContentLevelEnum } from '../../../enum/content/content.level.enum';
import { ContentStatusEnum } from '../../../enum/content/content.status.enum';
import { ApiProperty } from '@nestjs/swagger';
import { ContentDelayEnum } from '../../../enum/content/content.delay.enum';

export class TaskUpdateDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    description: 'part ticket id',
    example: 1,
  })
  partId: number;

  @ApiProperty({
    description: 'division ticket id',
    example: 1,
  })
  divisionId: number;

  @ApiProperty({
    description: '티켓 id',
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
    description: '시작일',
    example: '2025-01-01',
  })
  startDate: Date | null;

  @ApiProperty({
    description: '종료일',
    example: '2025-01-01',
  })
  endDate: Date | null;

  @ApiProperty({
    description: '담당자 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  workerUid: string | null;

  @ApiProperty({
    description: '담당자 이름',
    example: '작업자',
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
    example: ContentStatusEnum.WAIT,
  })
  status: ContentStatusEnum | null;

  @ApiProperty({
    description: '업무 지연 사유',
    example: ContentDelayEnum.CLIENT_DELAY,
  })
  delayReason: ContentDelayEnum | null;
}
