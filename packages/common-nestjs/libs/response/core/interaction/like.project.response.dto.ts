// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports

// ** Pipe Imports
import { Expose, Type } from 'class-transformer';
import { ResponseDto } from '../../../types';


export class LikeProjectDto {
  @ApiProperty({ example: 1, description: '프로젝트 ID' })
  @Expose()
  projectId: number;

  @ApiProperty({ example: 1, description: '팀장 유저 ID' })
  @Expose()
  userId: number;

  @ApiProperty({ example: '팀장장', description: '팀장이름' })
  @Expose()
  name: string;

  @ApiProperty({
    example: '프로젝트 제목',
    description: '프로젝트 제목',
  })
  @Expose()
  title: string;

  @ApiProperty({
    example: '2025-06-29T15:00:00.000Z',
    description: '모집마감일',
  })
  @Expose()
  recruitmentPeriod: string;

  @ApiProperty({
    example: ['주식', '부동산', '채팅'],
    description: '프로젝트 서비스 태그 리스트',
  })
  @Expose()
  tags: string[];

  @ApiProperty({
    example: ['React', 'Node.js', 'TypeScript'],
    description: '프로젝트 스택 리스트',
  })
  @Expose()
  stacks: string[];
}

// ** GET : /api/vi/interaction/like/project
export class LikeProjectResponseDto extends ResponseDto {
  @ApiProperty({
    type: LikeProjectDto,
    description: '응답 데이터',
  })
  data: LikeProjectDto[];
}
