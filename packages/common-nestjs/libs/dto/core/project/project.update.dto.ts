// ** Swagger Imports
import { ApiConsumes, ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { ProjectForm } from '../../../enum/project/project.form.enum';

export class RequestProjectUpdateDto {
  @ApiProperty({ description: '수정할 프로젝트 ID' })
  @IsNumber()
  projectId: number;

  @ApiProperty({ description: '프로젝트 소개', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  detail?: string;

  @ApiProperty({ description: '모집 형태', enum: ProjectForm, required: false })
  @IsOptional()
  @IsEnum(ProjectForm)
  form?: ProjectForm;

  @ApiProperty({ description: '기술 스택 ID 목록', example: [1, 2, 3] })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  stack?: number[];

  @ApiProperty({ description: '모집 포지션 목록', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  part?: string[];

  @ApiProperty({ description: '포지션 별 인원 수', required: false })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  personnel?: number[];
}
