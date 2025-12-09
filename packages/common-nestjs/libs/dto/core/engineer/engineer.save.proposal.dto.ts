// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber } from 'class-validator';

export class RequestSaveProposalDto {
  @ApiProperty({ example: 1, description: '엔지니어 ID' })
  @IsNumber()
  @IsNotEmpty()
  engineerId: number;

  @ApiProperty({ example: 1, description: '참여할 프로젝트 ID' })
  @IsNumber()
  @IsNotEmpty()
  projectId: number;

  @ApiProperty({
    example: [1, 2],
    description: '희망 파트 ID 배열',
    isArray: true,
    type: Number,
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsNumber({}, { each: true })
  partIds: number[];
}
