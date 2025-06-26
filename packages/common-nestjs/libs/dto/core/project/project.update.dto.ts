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
  ValidateNested,
} from 'class-validator';
import { ProjectForm } from '../../../enum/project/project.form.enum';
import { Type } from 'class-transformer';

class PartDto {
  @ApiProperty({ description: '포지션 이름', example: '프론트엔드' })
  @IsString()
  part: string;

  @ApiProperty({ description: '필요 인원 수', example: 2 })
  @IsNumber()
  personnel: number;
}

export class RequestProjectUpdateDto {
  @ApiProperty({ description: '수정할 프로젝트 ID', example: 1 })
  @IsNumber()
  projectId: number;

  @ApiProperty({
    description: '프로젝트 소개',
    example: '프로젝트 소개',
    required: false,
  })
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
  stackIds?: number[];

  @ApiProperty({
    description: '모집 포지션과 인원 목록',
    type: [PartDto],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PartDto)
  parts?: PartDto[];
}
