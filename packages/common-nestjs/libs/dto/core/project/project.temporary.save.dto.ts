// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import {
  IsArray,
  IsDateString,
  IsNotEmpty,
  IsString,
  MaxLength,
} from 'class-validator';

export class RequestProjectTemporarySaveDto {
  @ApiProperty({ description: '프로젝트 제목', example: '프로젝트 제목' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  title: string;

  @ApiProperty({ description: '프로젝트 소개', example: '현재 프로젝트는 ~' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  detail: string;

  @ApiProperty({
    description: '프로젝트 시작일',
    example: '2025-01-01',
    required: false,
  })
  @IsDateString()
  startDate?: Date;

  @ApiProperty({
    description: '프로젝트 종료일',
    example: '2025-12-31',
    required: false,
  })
  @IsDateString()
  endDate?: Date;

  @ApiProperty({ description: '모집 분야', example: ['프론트엔드', '백엔드'] })
  @IsArray()
  @IsString({ each: true })
  part: string[];
}
