// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

// ** Pipe Imports
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ProjectEducation } from '../../../enum/project/project.education.enum';
import { ProjectForm } from '../../../enum/project/project.form.enum';
import { ProjectPeriod } from '../../../enum/project/project.period.enum';
import { ProjectPersonalHistory } from '../../../enum/project/project.personal.enum';
import { RequestProjectStackSaveDto } from './project.stack.save.dto';

export class RequestProjectSaveDto {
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
    description: '기술 스택 목록',
    type: [RequestProjectStackSaveDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @ArrayMinSize(1, { message: '스택은 최소 1개 이상이어야 합니다.' })
  @Type(() => RequestProjectStackSaveDto)
  stack: RequestProjectStackSaveDto[];

  @ApiProperty({ description: '모집 형태', enum: ProjectForm })
  @IsEnum(ProjectForm)
  form: ProjectForm;

  @ApiProperty({ description: '모집 분야', example: ['프론트엔드', '백엔드'] })
  @IsArray()
  @IsString({ each: true })
  part: string[];

  @ApiProperty({ description: '모집 인원', example: [2, 1] })
  @IsArray()
  @IsNumber({}, { each: true })
  personnel: number[];

  @ApiProperty({ description: '모집 기간', example: '2025-06-30' })
  @IsDateString()
  recruitmentPeriod: Date;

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

  @ApiProperty({ description: '프로젝트 진행 기간', enum: ProjectPeriod })
  @IsEnum(ProjectPeriod)
  progressPeriod: ProjectPeriod;

  @ApiProperty({
    description: '서비스 태그',
    example: ['부동산', '주식', '채팅'],
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @ArrayMaxSize(5)
  tag: string[];

  @ApiProperty({
    description: '희망 팀원 역량',
    example: ['재활용 가능한 코드', '커뮤니케이션'],
  })
  @IsArray()
  @IsString({ each: true })
  competency: string[];

  @ApiProperty({ description: '희망 팀원 학력', enum: ProjectPersonalHistory })
  @IsEnum(ProjectPersonalHistory)
  education: ProjectPersonalHistory;

  @ApiProperty({ description: '희망 팀원 경력', enum: ProjectEducation })
  @IsEnum(ProjectEducation)
  personalHistory: ProjectEducation;

  @ApiProperty({
    description: '희망 활동 장소',
    example: '대한민국 서울특별시',
  })
  @IsString()
  location: string;
}
