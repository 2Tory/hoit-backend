import { ApiProperty } from '@nestjs/swagger';

export class ProjectPartCreateRequestDto {
  @ApiProperty({
    example: '12345',
    description: '프로젝트 ID',
    required: true,
  })
  projectId: number;

  @ApiProperty({
    example: 'PM',
    description: '프로젝트 파트 이름',
    required: true,
  })
  part: string;
}