import { ApiProperty } from '@nestjs/swagger';
import { ContentPriorityEnum } from '../../../enum/content/content.priority.enum';
import { ContentStatusEnum } from '../../../enum/content/content.status.enum';
import { ContentLevelEnum } from '../../../enum/content/content.level.enum';
import { ResponseDto } from '../../../types';
import { HistoryStatusEnum } from '../../../enum/history/history.status.enum';
import { ContentDelayEnum } from '../../../enum/content/content.delay.enum';

export class TaskMemberListDto {
  @ApiProperty({
    description: '멤버 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  memberUid: string;

  @ApiProperty({
    description: '멤버 이름',
    example: '홍길동',
  })
  name: string;

  @ApiProperty({
    description: '멤버 프로필 이미지',
    example: 'https://example.com/profile.jpg',
  })
  profileImage: string;

  @ApiProperty({
    description: '멤버 파트 id',
    example: 1,
  })
  partId: number;

  @ApiProperty({
    description: '멤버 파트',
    example: '파트',
  })
  part: string;

  @ApiProperty({
    description: '멤버 역할',
    example: '팀장',
  })
  role: string;

  @ApiProperty({
    description: '멤버 스포트',
    example: '스포트',
  })
  spot: string;

  @ApiProperty({
    description: '멤버 색상 코드',
    example: '#000000',
  })
  colorCode: string;
}

export class DivisionListDto {
  @ApiProperty({
    description: 'Division',
    example: 'Division',
  })
  division: string;
}

export class PartListDto {
  @ApiProperty({
    description: 'Part',
    example: 'Part',
  })
  part: string;

  @ApiProperty({
    description: 'Division 목록',
    type: [DivisionListDto],
  })
  divisionList: DivisionListDto[];
}

export class MentionListDto {
  @ApiProperty({
    description: '멘션 id',
    example: 1,
  })
  mentionId: number;
}

export class IssueListDto {
  @ApiProperty({
    description: '이슈 id',
    example: 1,
  })
  issueId: number;

  @ApiProperty({
    description: '이슈 제목',
    example: '이슈 제목',
  })
  title: string;

  @ApiProperty({
    description: '이슈 담당자',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  workerUid: string | null;

  @ApiProperty({
    description: '이슈 담당자 이름',
    example: '홍길동',
  })
  workerName: string | null;

  @ApiProperty({
    description: '이슈 상태',
    example: ContentStatusEnum.WAIT,
  })
  status: ContentStatusEnum;
}

export class TaskHistoryDto {
  @ApiProperty({
    description: '생성자 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  createrUid: string;

  @ApiProperty({
    description: '생성자 이름',
    example: '홍길동',
  })
  createrName: string;

  @ApiProperty({
    description: '행동 타입',
    example: HistoryStatusEnum.CREATE,
  })
  status: HistoryStatusEnum;

  @ApiProperty({
    description: '순서',
    example: 1,
  })
  order: number;

  @ApiProperty({
    description: '지연 사유',
    example: ContentDelayEnum.CLIENT_DELAY,
  })
  delayReason: ContentDelayEnum | null;

  @ApiProperty({
    description: '변경 전 상태',
    example: ContentStatusEnum.WAIT,
  })
  beforeStatus: ContentStatusEnum | null;

  @ApiProperty({
    description: '변경 후 상태',
    example: ContentStatusEnum.DONE,
  })
  afterStatus: ContentStatusEnum | null;

  @ApiProperty({
    description: '변경 내용',
    example: '업무 상태 변경',
  })
  detail: string;

  @ApiProperty({
    description: '생성 시간',
    example: '2025-01-01 12:00:00',
  })
  createdDate: Date;
}

export class TaskDto {
  @ApiProperty({
    description: '업무 id',
    example: 1,
  })
  ticketId: number;

  @ApiProperty({
    description: 'Part',
    example: 'Part',
  })
  part: string | null;

  @ApiProperty({
    description: 'Division',
    example: 'Division',
  })
  division: string | null;

  @ApiProperty({
    description: '업무 제목',
    example: '업무 제목',
  })
  title: string;

  @ApiProperty({
    description: '업무 내용',
    example: '업무 내용',
  })
  detail: string | null;

  @ApiProperty({
    description: '업무 시작일',
    example: '2025-01-01',
  })
  startDate: Date | null;

  @ApiProperty({
    description: '업무 종료일',
    example: '2025-01-01',
  })
  endDate: Date | null;

  @ApiProperty({
    description: '업무 상태',
    example: ContentStatusEnum.WAIT,
  })
  status: ContentStatusEnum | null;

  @ApiProperty({
    description: '업무 중요도',
    example: ContentPriorityEnum.LOW,
  })
  priority: ContentPriorityEnum | null;

  @ApiProperty({
    description: '업무 난이도',
    example: ContentLevelEnum.HARD,
  })
  level: ContentLevelEnum | null;

  @ApiProperty({
    description: '업무 담당자 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  workerUid: string | null;

  @ApiProperty({
    description: '업무 담당자',
    example: '홍길동',
  })
  workerName: string | null;

  @ApiProperty({
    description: '업무 멤버 목록',
    type: [TaskMemberListDto],
  })
  memberList: TaskMemberListDto[];

  @ApiProperty({
    description: '이슈 목록',
    type: [IssueListDto],
  })
  issueList: IssueListDto[];

  @ApiProperty({
    description: '업무 기록',
    type: [TaskHistoryDto],
  })
  taskHistory: TaskHistoryDto[];

  @ApiProperty({
    description: 'Part 목록',
    type: [PartListDto],
  })
  partList: PartListDto[];
}

export class TaskDataDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    type: TaskDto,
    description: '업무 정보',
  })
  data: TaskDto;
}

export class TaskGetOneResponseDto extends ResponseDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    type: TaskDto,
    description: '업무 정보',
  })
  data: TaskDto;
}
