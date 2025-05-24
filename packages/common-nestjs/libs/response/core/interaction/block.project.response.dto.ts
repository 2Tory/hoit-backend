// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto, Enum, Entity Imports

// ** Pipe Imports
import { Expose, Type } from 'class-transformer';
import { ResponseDto } from '../../../types';
import { BaseProjectDto } from './base.project.dto';


export class BlockProjectDto extends BaseProjectDto{}

// ** GET : /api/vi/interaction/like/project
export class BlockProjectResponseDto extends ResponseDto {
  @ApiProperty({
    type: BlockProjectDto,
    description: '응답 데이터',
  })
  data: BlockProjectDto[];
}
