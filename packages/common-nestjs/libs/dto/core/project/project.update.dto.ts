// ** Swagger Imports
import { ApiConsumes, ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import {
  ArrayMaxSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ProjectForm } from '../../../enum/project/project.form.enum';
import { Type } from 'class-transformer';
import { RequestProjectStackSaveDto } from './project.stack.save.dto';
import { ProjectPeriod } from '../../../enum/project/project.period.enum';
import { ProjectPersonalHistory } from '../../../enum/project/project.personal.enum';
import { ProjectEducation } from '../../../enum/project/project.education.enum';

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
  @Type(() => Number)
  projectId: number;

  @ApiProperty({
    description: '프로젝트 제목',
    example: '프로젝트 제목',
    required: false,
  })
  @IsString()
  @IsOptional()
  @MaxLength(30)
  title?: string;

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

  @ApiProperty({
    description: '기술 스택 목록',
    type: [RequestProjectStackSaveDto],
    required: false,
  })
  @IsArray()
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => RequestProjectStackSaveDto)
  stack?: RequestProjectStackSaveDto[];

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

  @ApiProperty({
    description: '모집 기간',
    example: '2025-10-10',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  recruitmentPeriod?: Date;

  @ApiProperty({
    description: '프로젝트 시작일',
    example: '2025-01-01',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  startDate?: Date;

  @ApiProperty({
    description: '프로젝트 종료일',
    example: '2025-12-31',
    required: false,
  })
  @IsDateString()
  @IsOptional()
  endDate?: Date;

  @ApiProperty({
    description: '프로젝트 진행 기간',
    enum: ProjectPeriod,
    required: false,
  })
  @IsEnum(ProjectPeriod)
  @IsOptional()
  progressPeriod?: ProjectPeriod;

  @ApiProperty({
    description: '서비스 태그',
    example: ['부동산', '주식', '채팅'],
    required: false,
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @ArrayMaxSize(5)
  tag?: string[];

  @ApiProperty({
    description: '희망 팀원 역량',
    example: ['재활용 가능한 코드', '커뮤니케이션'],
    required: false,
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  competency?: string[];

  @ApiProperty({
    description: '희망 팀원 학력',
    enum: ProjectPersonalHistory,
    required: false,
  })
  @IsEnum(ProjectPersonalHistory)
  @IsOptional()
  education?: ProjectPersonalHistory;

  @ApiProperty({
    description: '희망 팀원 경력',
    enum: ProjectEducation,
    required: false,
  })
  @IsEnum(ProjectEducation)
  @IsOptional()
  personalHistory?: ProjectEducation;

  @ApiProperty({
    description: '희망 활동 장소',
    example: '대한민국 서울특별시',
    required: false,
  })
  @IsString()
  @IsOptional()
  location?: string;
}
