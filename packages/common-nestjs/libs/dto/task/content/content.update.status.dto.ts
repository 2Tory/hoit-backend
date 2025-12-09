import { ApiProperty } from '@nestjs/swagger';
import { ContentStatusEnum } from '../../../enum/content/content.status.enum';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class ContentUpdateStatusDto {
  @ApiProperty({
    description: '프로젝트 uid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsString()
  projectUid: string;

  @ApiProperty({
    description: '업무 id',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  taskId: number | null;

  @ApiProperty({
    description: '이슈 id',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  issueId: number | null;

  @ApiProperty({
    description: '상태',
    example: ContentStatusEnum.IN_PROGRESS,
  })
  @IsNotEmpty()
  @IsEnum(ContentStatusEnum)
  status: ContentStatusEnum;
}
