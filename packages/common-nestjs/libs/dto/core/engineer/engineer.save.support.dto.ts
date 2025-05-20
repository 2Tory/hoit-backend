// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { ArrayNotEmpty, IsArray, IsNotEmpty, IsNumber } from 'class-validator';

export class RequestSaveSupportDto {
  @ApiProperty({ example: 1, description: '엔지니어 ID' })
  @IsNumber()
  @IsNotEmpty()
  engineerId: number;

  @ApiProperty({ example: 1, description: '프로젝트 ID' })
  @IsNumber()
  @IsNotEmpty()
  projectId: number;

  @ApiProperty({ example: [1, 2], description: '파트 ID 목록' })
  @IsArray()
  @ArrayNotEmpty()
  @IsNumber({}, { each: true })
  partIds: number[];
}
