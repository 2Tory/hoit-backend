import { ContentPriorityEnum } from '../../../enum/content/content.priority.enum';
import { ContentLevelEnum } from '../../../enum/content/content.level.enum';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class TaskCreateDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsString()
  projectUid: string;

  @ApiProperty({
    description: 'WBS id',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  wbsId: number;

  @ApiProperty({
    description: 'part',
    example: '기획',
  })
  @IsNotEmpty()
  @IsString()
  part: string;

  @ApiProperty({
    description: 'division',
    example: '개발',
  })
  @IsNotEmpty()
  @IsString()
  division: string;

  @ApiProperty({
    description: '제목',
    example: '제목',
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({
    description: '내용',
    example: '내용',
  })
  @IsOptional()
  @IsString()
  detail: string | null;

  @ApiProperty({
    description: '시작일',
    example: '2025-01-01',
  })
  @IsOptional()
  @IsString()
  startDate: string | null;

  @ApiProperty({
    description: '종료일',
    example: '2025-01-01',
  })
  @IsOptional()
  @IsString()
  endDate: string | null;

  @ApiProperty({
    description: '작업자 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsString()
  workerUid: string | null;

  @ApiProperty({
    description: '작업자 이름',
    example: '작업자',
  })
  @IsOptional()
  @IsString()
  workerName: string | null;

  @ApiProperty({
    description: '중요도',
    example: ContentPriorityEnum.LOW,
  })
  @IsOptional()
  @IsEnum(ContentPriorityEnum)
  priority: ContentPriorityEnum | null;

  @ApiProperty({
    description: '난이도',
    example: ContentLevelEnum.HARD,
  })
  @IsOptional()
  @IsEnum(ContentLevelEnum)
  level: ContentLevelEnum | null;
}
