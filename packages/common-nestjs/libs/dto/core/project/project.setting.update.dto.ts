import { ApiProperty } from '@nestjs/swagger';

export class ProjectSettingUpdateDto {
  @ApiProperty({
    type: 'number',
    description: '프로젝트 ID',
    example: 1,
    required: true,
  })
  projectId: number;

  @ApiProperty({
    type: 'string',
    description: '프로젝트 제목',
    example: '프로젝트 제목',
    required: false,
  })
  title?: string;

  @ApiProperty({
    type: 'string',
    description: '프로젝트 설명',
    example: '프로젝트 설명',
    required: false,
  })
  detail?: string;

  @ApiProperty({
    example: '2025-01-01',
    description: '프로젝트 종료일',
  })
  endDate?: Date;
}