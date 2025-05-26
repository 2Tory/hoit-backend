// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports

// ** Pipe Imports
import { Expose, Type } from 'class-transformer';
import { ResponseDto } from '../../../types';
import { BaseProjectDto } from './base.project.dto';


export class LikeProjectDto extends BaseProjectDto{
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
