// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports
// ** Pipe Imports
import { Expose } from 'class-transformer';
import { ProjectStatus } from '../../../enum/project/project.status.enum';
import { ResponseDto } from '../../../types';
import { BaseProjectDto } from './base.project.dto';

export class LikeProjectDto extends BaseProjectDto {
  @ApiProperty({
    example: '2025-06-29T15:00:00.000Z',
    description: '모집마감일',
  })
  @Expose()
  recruitmentPeriod: string;
}

export class BlockProjectDto extends BaseProjectDto {}

// ** GET : /api/vi/interaction/like/project
export class LikeProjectResponseDto extends ResponseDto {
  @ApiProperty({
    type: LikeProjectDto,
    description: '응답 데이터',
  })
  data: LikeProjectDto[];
}

// ** GET : /api/vi/interaction/like/project
export class BlockProjectResponseDto extends ResponseDto {
  @ApiProperty({
    type: BlockProjectDto,
    description: '응답 데이터',
  })
  data: BlockProjectDto[];
}

export class ListProjectDto {
  @ApiProperty({ example: 1, description: '프로젝트 ID' })
  projectId: number;

  @ApiProperty({
    example: 'c1cafadc-6b77-46a8-b3c0-c48d4a41cd02',
    description: '프로젝트 UID',
  })
  projectUid: string;

  @ApiProperty({ example: '프로젝트 제목', description: '프로젝트 제목' })
  title: string;

  @ApiProperty({ example: '프로젝트 UID', description: '프로젝트 고유 아이디' })
  detail: string;

  @ApiProperty({ example: '시작일', description: '2025-01-01' })
  startDate: Date;

  @ApiProperty({ example: '종료일', description: '2025-12-31' })
  endDate: Date;

  @ApiProperty({ example: '총 참여인원', description: '10' })
  totalPersonnel: number;

  @ApiProperty({ example: '파트', description: '1파트 2명' })
  parts: string[];

  @ApiProperty({ example: '진행률', description: '50' })
  progressRate: number;

  @ApiProperty({
    example: 'RECRUIT',
    description: '프로젝트 상태 [RECRUIT, PROGRESS, TEMP, END]',
  })
  status: ProjectStatus;
}

export class ListProjectResponseDto extends ResponseDto {
  @ApiProperty({
    type: [ListProjectDto],
    description: '응답 데이터',
  })
  data: ListProjectDto[];
}
