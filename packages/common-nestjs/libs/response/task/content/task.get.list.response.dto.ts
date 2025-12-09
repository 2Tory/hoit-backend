import { ApiProperty } from '@nestjs/swagger';
import { ContentLevelEnum } from '../../../enum/content/content.level.enum';
import { ContentPriorityEnum } from '../../../enum/content/content.priority.enum';
import { ContentStatusEnum } from '../../../enum/content/content.status.enum';
import { ResponseDto } from '../../../types';

export class TaskListDto {
  @ApiProperty({
    description: '업무 id',
    example: 1,
  })
  taskId: number;

  @ApiProperty({
    description: '업무명',
    example: '업무명',
  })
  title: string;

  @ApiProperty({
    description: 'part',
    example: 'part',
  })
  part: string;

  @ApiProperty({
    description: 'division',
    example: 'division',
  })
  division: string;

  @ApiProperty({
    description: '업무 내용',
    example: '업무 내용',
  })
  content: string;

  @ApiProperty({
    description: '업무 담당자',
    example: '담당자',
  })
  workerName: string | null;

  @ApiProperty({
    description: '업무 담당자 프로필 이미지',
    example: 'https://example.com/profile.jpg',
  })
  workerProfileImage: string | null;

  @ApiProperty({
    description: '업무 종료일',
    example: '2025-01-01',
  })
  endDate: Date | null;

  @ApiProperty({
    description: '업무 난이도',
    example: ContentLevelEnum.HARD,
  })
  level: ContentLevelEnum | null;

  @ApiProperty({
    description: '업무 중요도',
    example: ContentPriorityEnum.LOW,
  })
  priority: ContentPriorityEnum | null;

  @ApiProperty({
    description: '업무 상태',
    example: ContentStatusEnum.WAIT,
  })
  status: ContentStatusEnum;

  @ApiProperty({
    description: '업무 생성일',
    example: '2025-01-01 12:00:00',
  })
  createdDate: Date;
}

export class IssueListDataDto {
  @ApiProperty({
    description: '이슈 id',
    example: 1,
  })
  issueId: number;

  @ApiProperty({
    description: '이슈명',
    example: '이슈명',
  })
  title: string;

  @ApiProperty({
    description: '이슈명',
    example: '이슈명',
  })
  issueTitle: string;

  @ApiProperty({
    description: 'part',
    example: 'part',
  })
  part: string;

  @ApiProperty({
    description: 'division',
    example: 'division',
  })
  division: string;

  @ApiProperty({
    description: '이슈 내용',
    example: '이슈 내용',
  })
  content: string;

  @ApiProperty({
    description: '이슈 담당자',
    example: '담당자',
  })
  workerName: string | null;

  @ApiProperty({
    description: '이슈 담당자 프로필 이미지',
    example: 'https://example.com/profile.jpg',
  })
  workerProfileImage: string | null;

  @ApiProperty({
    description: '이슈 난이도',
    example: ContentLevelEnum.HARD,
  })
  level: ContentLevelEnum | null;

  @ApiProperty({
    description: '이슈 중요도',
    example: ContentPriorityEnum.LOW,
  })
  priority: ContentPriorityEnum | null;

  @ApiProperty({
    description: '이슈 상태',
    example: ContentStatusEnum.WAIT,
  })
  status: ContentStatusEnum;

  @ApiProperty({
    description: '이슈 생성일',
    example: '2025-01-01 12:00:00',
  })
  createdDate: Date;
}

export class ContentListDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    description: '업무 목록',
    type: [TaskListDto],
  })
  taskList: TaskListDto[];

  @ApiProperty({
    description: '이슈 목록',
    type: [IssueListDataDto],
  })
  issueList: IssueListDataDto[];
}

export class TaskGetListResponseDto extends ResponseDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    description: '업무 목록',
    type: [TaskListDto],
  })
  taskList: TaskListDto[];

  @ApiProperty({
    description: '이슈 목록',
    type: [IssueListDataDto],
  })
  issueList: IssueListDataDto[];
}
