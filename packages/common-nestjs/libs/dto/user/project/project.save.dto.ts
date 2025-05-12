// ** Swagger Imports
import { ProjectEducation } from '@/src/modules/project/enum/project.education.enum';
import { ProjectForm } from '@/src/modules/project/enum/project.form.enum';
import { ProjectPeriod } from '@/src/modules/project/enum/project.period.enum';
import { ProjectPersonalHistory } from '@/src/modules/project/enum/project.personal.enum';
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { ArrayMaxSize, IsArray, IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';

export class RequestProjectSaveDto {
    @ApiProperty({ description: '프로젝트 제목', example: '' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(30)
    title: string;
  
    @ApiProperty({ description: '프로젝트 소개', example: 'AI 기반의 캘린더 추천 및 스케줄링 자동화 시스템' })
    @IsString()
    @IsNotEmpty()
    @MaxLength(500)
    detail: string;
  
    @ApiProperty({ description: '기술 스택', example: ['Next.js', 'React', 'JAVA'] })
    @IsArray()
    @IsString({ each: true })
    stack: string[];
  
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
  
    @ApiProperty({ description: '프로젝트 진행 기간', enum: ProjectPeriod })
    @IsEnum(ProjectPeriod)
    progressPeriod: ProjectPeriod;
  
    @ApiProperty({ description: '서비스 태그', example: ['부동산', '주식', '채팅'] })
    @IsArray()
    @IsString({ each: true })
    @IsNotEmpty({ each: true })
    @ArrayMaxSize(5)
    tag: string[];
  
    @ApiProperty({ description: '희망 팀원 역량', example: ['재활용 가능한 코드', '커뮤니케이션'] })
    @IsArray()
    @IsString({ each: true })
    competency: string[];
  
    @ApiProperty({ description: '희망 팀원 학력', enum: ProjectEducation })
    @IsEnum(ProjectEducation)
    education: ProjectEducation;
  
    @ApiProperty({ description: '희망 팀원 경력', enum: ProjectPersonalHistory })
    @IsEnum(ProjectPersonalHistory)
    personalHistory: ProjectPersonalHistory;
  
    @ApiProperty({ description: '희망 활동 장소', example: '대한민국 서울특별시' })
    @IsString()
    location: string;
  }