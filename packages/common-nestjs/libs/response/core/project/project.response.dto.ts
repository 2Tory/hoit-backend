import { ApiProperty } from '@nestjs/swagger';
import { ProjectStatus } from '../../../enum/project/project.status.enum';
import { ResponseDto } from '../../../types';

export class ProjectPartResponseDto {
  @ApiProperty({
    example: 1,
    description: 'Part ID',
  })
  id: number;

  @ApiProperty({
    example: 'Frontend Development',
    description: '파트 이름',
  })
  name: string;

  constructor(id: number, name: string) {
    this.id = id;
    this.name = name;
  }
}

export class ProjectResponseDto {
  @ApiProperty({
    example: 1,
    description: 'Project ID',
  })
  id: number;

  @ApiProperty({
    example: 'Project Alpha',
    description: '프로젝트 이름',
  })
  name: string;

  @ApiProperty({
    example: 'This is a sample project description.',
    description: '프로젝트 설명',
  })
  description: string;

  @ApiProperty({
    example: '2023-01-01T00:00:00Z',
    description: '프로젝트 시작 날짜',
  })
  startDate: Date;

  @ApiProperty({
    example: '2023-12-31T23:59:59Z',
    description: '프로젝트 종료 날짜',
  })
  endDate: Date;

  @ApiProperty({
    example: 'PROGRESS',
    enum: ProjectStatus,
    description: '프로젝트 상태 (PROGRESS, END, TEMP, RECRUIT)',
  })
  status: ProjectStatus;

  @ApiProperty({
    type: ProjectPartResponseDto,
    isArray: true,
    description: '프로젝트에 참여하는 파트 리스트',
  })
  parts: ProjectPartResponseDto[];

  @ApiProperty({
    example: '2025-01-01',
    description: '프로젝트 생성일',
  })
  createdDate: Date;

  @ApiProperty({
    example: '2025-01-02',
    description: '프로젝트 수정일',
  })
  modifiedDate: Date;
}

export class ProjectResponse extends ResponseDto {
  @ApiProperty({
    type: ProjectResponseDto,
    isArray: true,
    description: '프로젝트 리스트',
  })
  data: ProjectResponseDto[];
}