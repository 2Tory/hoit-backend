import { ContentPriorityEnum } from '../../../enum/content/content.priority.enum';
import { ContentLevelEnum } from '../../../enum/content/content.level.enum';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { IsNumber } from 'class-validator';
import { ContentStatusEnum } from '../../../enum/content/content.status.enum';

export class IssueCreateDto {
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
    description: '이슈 발생 업무 티켓 id',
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
    description: '담당자 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsString()
  workerUid: string | null;

  @ApiProperty({
    description: '담당자 이름',
    example: '담당자',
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
    description: '멘션 유저 uid',
    example: ['123e4567-e89b-12d3-a456-426614174000'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  mentionUserUids: string[] | null;

  @ApiProperty({
    description: '이슈 상태',
    example: ContentStatusEnum.WAIT,
  })
  @IsOptional()
  @IsEnum(ContentStatusEnum)
  status: ContentStatusEnum = ContentStatusEnum.WAIT;
}
