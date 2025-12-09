import { ApiProperty } from '@nestjs/swagger';
import { ResponseDto } from '../../../types';
import { ProjectEducation } from '../../../enum/project/project.education.enum';
import { ProjectPersonalHistory } from '../../../enum/project/project.personal.enum';

export class SearchKeywordDto {
  @ApiProperty({ example: 1 })
  keywordId: number;

  @ApiProperty({ example: 'NestJS' })
  keyword: string;
}

export class ProjectPartDto {
  @ApiProperty({ example: '프론트' })
  part: string;

  @ApiProperty({ example: 2 })
  personnel: number;

  @ApiProperty({ example: 0 })
  supportCount: number;
}

export class ProjectSearchDto {
  @ApiProperty({ example: 1 })
  projectId: number;

  @ApiProperty({ example: '프로젝트 제목' })
  title: string;

  @ApiProperty({ example: '프로젝트 설명' })
  detail: string;

  @ApiProperty({ example: '1년 이상' })
  progressPeriod: string;

  @ApiProperty({ example: '모집 완료' })
  recruitmentStatus: string;

  @ApiProperty({ example: ['AI', '협업툴', '채팅'], isArray: true })
  tags: string[];

  @ApiProperty({ example: ['TypeScript', 'React', 'Node.js'], isArray: true })
  stacks: string[];

  @ApiProperty({ example: '홍길동', nullable: true })
  teamLeaderName: string | null;

  @ApiProperty({ type: [ProjectPartDto] })
  parts: ProjectPartDto[];

  @ApiProperty({ example: '1년 이상' })
  education: ProjectEducation;

  @ApiProperty({ example: '대졸 이상' })
  personalHistory: ProjectPersonalHistory;

  @ApiProperty({ example: '2025-07-04T15:00:00.000Z' })
  recruitmentPeriod: string;

  @ApiProperty({ example: '대한민국 서울특별시' })
  location: string;
}

//프로젝트 최근 검색어
export class ProjectSearchKeywordListResponsDto extends ResponseDto {
  @ApiProperty({ type: SearchKeywordDto, description: '최근 검색어' })
  data: SearchKeywordDto[];
}

//프로젝트 유사 검색어
export class SimilarKeywordListResponseDto extends ResponseDto {
  @ApiProperty({
    example: ['React'],
    description: '유사 검색어 목록',
    isArray: true,
  })
  data: string[];
}

//프로젝트 검색
export class ProjectSearchResponseDto extends ResponseDto {
  @ApiProperty({ type: [ProjectSearchDto] })
  data: ProjectSearchDto[];
}
