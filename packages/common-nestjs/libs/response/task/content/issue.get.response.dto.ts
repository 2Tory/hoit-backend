import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';
import { ContentStatusEnum } from '../../../enum/content/content.status.enum';
import { ContentPriorityEnum } from '../../../enum/content/content.priority.enum';
import { ContentLevelEnum } from '../../../enum/content/content.level.enum';
import { HistoryStatusEnum } from '../../../enum/history/history.status.enum';

export class IssueMemberListDto {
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

export class IssueHistoryDto {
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

export class IssueMentionListDto {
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

export class IssueDto {
  @ApiProperty({
    description: '이슈 id',
    example: 1,
  })
  issueId: number;

  @ApiProperty({
    description: '이슈 발생 업무 id',
    example: 1,
  })
  ticketId: number;

  @ApiProperty({
    description: '이슈 발생 업무 제목',
    example: '이슈 발생 업무 제목',
  })
  ticketTitle: string;

  @ApiProperty({
    description: '이슈 제목',
    example: '이슈 제목',
  })
  title: string;

  @ApiProperty({
    description: '이슈 내용',
    example: '이슈 내용',
  })
  detail: string | null;

  @ApiProperty({
    description: '이슈 상태',
    example: ContentStatusEnum.WAIT,
  })
  status: ContentStatusEnum | null;

  @ApiProperty({
    description: '이슈 중요도',
    example: ContentPriorityEnum.LOW,
  })
  priority: ContentPriorityEnum | null;

  @ApiProperty({
    description: '이슈 난이도',
    example: ContentLevelEnum.HARD,
  })
  level: ContentLevelEnum | null;

  @ApiProperty({
    description: '이슈 담당자 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  workerUid: string | null;

  @ApiProperty({
    description: '이슈 담당자 이름',
    example: '홍길동',
  })
  workerName: string | null;

  @ApiProperty({
    description: '이슈 멤버 목록',
    type: [IssueMemberListDto],
  })
  memberList: IssueMemberListDto[];

  @ApiProperty({
    description: '이슈 멘션 유저 목록',
    type: [IssueMentionListDto],
  })
  mentionUserList: IssueMentionListDto[];

  @ApiProperty({
    description: '이슈 기록',
    type: [IssueHistoryDto],
  })
  issueHistory: IssueHistoryDto[];
}

export class IssueDataDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    type: IssueDto,
    description: '이슈 정보',
  })
  data: IssueDto;
}

export class IssueGetOneResponseDto extends ResponseDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    type: IssueDto,
    description: '이슈 정보',
  })
  data: IssueDto;
}
