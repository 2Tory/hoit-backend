import { ResponseDto } from '../../../types';
import { ApiProperty } from '@nestjs/swagger';
import { ContentStatusEnum } from '../../../enum/content/content.status.enum';

export class WbsDepthDto {
  @ApiProperty({
    example: 1,
    description: '티켓 Id',
  })
  ticketId: number;

  @ApiProperty({
    example: '티켓 제목',
    description: '티켓 제목',
  })
  title: string;

  @ApiProperty({
    example: 1,
    description: '티켓 정렬 순서',
  })
  order: number;

  @ApiProperty({
    example: 1,
    description: '티켓 부모 Id',
    nullable: true,
  })
  parentId: number | null;
}

export class TicketDto {
  @ApiProperty({
    example: 1,
    description: '티켓 Id',
  })
  ticketId: number;

  @ApiProperty({
    example: 1,
    description: '컨텐츠 Id',
  })
  contentId: number;

  @ApiProperty({
    example: '티켓 제목',
    description: '티켓 제목',
  })
  title: string;

  @ApiProperty({
    example: 1,
    description: '티켓 정렬 순서',
  })
  order: number;

  @ApiProperty({
    example: 1,
    description: '티켓 부모 Id',
  })
  parentId: number;

  @ApiProperty({
    example: '2025-01-01',
    description: '시작일',
    nullable: true,
  })
  startDate: Date | null;

  @ApiProperty({
    example: '2025-01-01',
    description: '종료일',
    nullable: true,
  })
  endDate: Date | null;

  @ApiProperty({
    example: '67c528b9-dc3d-44ae-bfa5-a5d4804f2ab9',
    description: '작업자 UID',
    nullable: true,
  })
  workerUid: string | null;

  @ApiProperty({
    example: '홍길동',
    description: '작업자 이름',
    nullable: true,
  })
  workerName: string | null;

  @ApiProperty({
    example: 'WAIT',
    description: '티켓 상태',
  })
  status: ContentStatusEnum;
}

export class Wbs2DepthDto extends WbsDepthDto {
  @ApiProperty({
    type: [TicketDto],
    description: '하위 티켓',
  })
  children: TicketDto[];
}

export class Wbs1DepthDto extends WbsDepthDto {
  @ApiProperty({
    type: [Wbs2DepthDto],
    description: '하위 티켓',
  })
  children: Wbs2DepthDto[];
}

export class WbsGetDto {
  @ApiProperty({
    example: 1,
    description: 'WBS Id',
  })
  wbsId: number;

  @ApiProperty({
    example: '프로젝트 WBS',
    description: 'WBS 제목',
  })
  title: string;

  @ApiProperty({
    type: [Wbs1DepthDto],
    description: 'WBS 구조',
  })
  wbs: Wbs1DepthDto[];
}

export class WbsGetDataDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    type: WbsGetDto,
    description: 'WBS 조회 응답 데이터',
  })
  data: WbsGetDto;
}

export class WbsGetResponseDto extends ResponseDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectUid: string;

  @ApiProperty({
    type: WbsGetDto,
    description: 'WBS 조회 응답 데이터',
  })
  data: WbsGetDto;
}
