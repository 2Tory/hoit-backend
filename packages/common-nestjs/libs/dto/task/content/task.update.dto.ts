import { ContentPriorityEnum } from '../../../enum/content/content.priority.enum';
import { ContentLevelEnum } from '../../../enum/content/content.level.enum';
import { ContentStatusEnum } from '../../../enum/content/content.status.enum';
import { ApiProperty } from '@nestjs/swagger';
import { ContentDelayEnum } from '../../../enum/content/content.delay.enum';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class TaskUpdateDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsString()
  projectUid: string;

  @ApiProperty({
    description: 'part',
    example: 1,
  })
  @IsNotEmpty()
  @IsString()
  part: string;

  @ApiProperty({
    description: 'division',
    example: 1,
  })
  @IsNotEmpty()
  @IsString()
  division: string;

  @ApiProperty({
    description: '티켓 id',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  ticketId: number;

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
  startDate: Date | null;

  @ApiProperty({
    description: '종료일',
    example: '2025-01-01',
  })
  @IsOptional()
  @IsString()
  endDate: Date | null;

  @ApiProperty({
    description: '담당자 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsString()
  workerUid: string | null;

  @ApiProperty({
    description: '담당자 이름',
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

  @ApiProperty({
    description: '상태',
    example: ContentStatusEnum.WAIT,
  })
  @IsOptional()
  @IsEnum(ContentStatusEnum)
  status: ContentStatusEnum | null;

  @ApiProperty({
    description: '업무 지연 사유',
    example: ContentDelayEnum.CLIENT_DELAY,
  })
  @IsOptional()
  @IsEnum(ContentDelayEnum)
  delayReason: ContentDelayEnum | null;
}
