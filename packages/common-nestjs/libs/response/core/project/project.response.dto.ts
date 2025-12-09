import { ApiProperty } from '@nestjs/swagger';
import { ProjectStatus } from '../../../enum/project/project.status.enum';
import { ResponseDto } from '../../../types';
import { ProjectMemberRole } from '../../../enum/project/project.role.enum';
import { ProjectMemberSpot } from '../../../enum/project/project.spot.enum';
import { ProjectEducation } from '../../../enum/project/project.education.enum';
import { ProjectPersonalHistory } from '../../../enum/project/project.personal.enum';
import { ProjectPeriod } from '../../../enum/project/project.period.enum';

export class ProjectPartResponseDto {
  @ApiProperty({
    example: 1,
    description: 'Part ID',
  })
  id: number;

  @ApiProperty({
    example: 'Frontend Development',
    description: '파트 이름',
  })
  name: string;

  constructor(id: number, name: string) {
    this.id = id;
    this.name = name;
  }
}

export class ProjectResponseDto {
  @ApiProperty({
    example: 1,
    description: 'Project ID',
  })
  id: number;

  @ApiProperty({
    example: 'Project Alpha',
    description: '프로젝트 이름',
  })
  name: string;

  @ApiProperty({
    example: 'This is a sample project description.',
    description: '프로젝트 설명',
  })
  description: string;

  @ApiProperty({
    example: '2023-01-01T00:00:00Z',
    description: '프로젝트 시작 날짜',
  })
  startDate: Date;

  @ApiProperty({
    example: '2023-12-31T23:59:59Z',
    description: '프로젝트 종료 날짜',
  })
  endDate: Date;

  @ApiProperty({
    example: 'PROGRESS',
    enum: ProjectStatus,
    description: '프로젝트 상태 (PROGRESS, END, TEMP, RECRUIT)',
  })
  status: ProjectStatus;

  @ApiProperty({
    type: ProjectPartResponseDto,
    isArray: true,
    description: '프로젝트에 참여하는 파트 리스트',
  })
  parts: ProjectPartResponseDto[];

  @ApiProperty({
    example: '2025-01-01',
    description: '프로젝트 생성일',
  })
  createdDate: Date;

  @ApiProperty({
    example: '2025-01-02',
    description: '프로젝트 수정일',
  })
  modifiedDate: Date;
}

export class ProjectResponse extends ResponseDto {
  @ApiProperty({
    type: ProjectResponseDto,
    isArray: true,
    description: '프로젝트 리스트',
  })
  data: ProjectResponseDto[];
}

export class ProjectDetailMemberDto {
  @ApiProperty({ example: '홍길동' })
  name: string;

  @ApiProperty({ example: '프론트' })
  part: string;

  @ApiProperty({ example: '멤버' })
  role: ProjectMemberRole;

  @ApiProperty({ example: '엔지니어' })
  spot: ProjectMemberSpot;
}

export class ProjectDetailPartStatusDto {
  @ApiProperty({ example: 1 })
  partId: number;

  @ApiProperty({ example: '프론트' })
  part: string;

  @ApiProperty({ example: 2 })
  recruitment: number;

  @ApiProperty({ example: 5 })
  support: number;

  @ApiProperty({ example: 2 })
  confirmed: number;
}

export class ProjectDetailResponseDto {
  @ApiProperty({ example: 1 })
  projectId: number;

  @ApiProperty({ example: '프로젝트 타이틀' })
  title: string;

  @ApiProperty({ example: '프로젝트 설명' })
  detail: string;

  @ApiProperty({ example: '신규' })
  form: string;

  @ApiProperty({ example: '홍길동' })
  leaderName: string;

  @ApiProperty({ example: ['NestJS', 'React'] })
  stacks: string[];

  @ApiProperty({ example: ['부동산', '주식'] })
  tags: string[];

  @ApiProperty({ example: ['커뮤니케이션', '재활용 가능한 코드'] })
  competency: string[];

  @ApiProperty({ type: ProjectDetailMemberDto, isArray: true })
  members: ProjectDetailMemberDto[];

  @ApiProperty({ type: ProjectDetailPartStatusDto, isArray: true })
  partStatus: ProjectDetailPartStatusDto[];

  @ApiProperty({ example: '2025-06-26T03:34:44.659Z' })
  recruitmentPeriod: string;

  @ApiProperty({ example: '대졸' })
  education: ProjectEducation;

  @ApiProperty({ example: '무관' })
  personalHistory: ProjectPersonalHistory;

  @ApiProperty({ example: '대한민국 서울특별시' })
  location: string;

  @ApiProperty({ example: '2025-06-26T03:34:44.659Z' })
  modifiedDate: Date;
}

//프로젝트 단일 조회
export class ProjectDetailResponse extends ResponseDto {
  @ApiProperty({ type: ProjectDetailResponseDto })
  data: ProjectDetailResponseDto;
}

//프로젝트 검색
export class ProjectDetailsResponse extends ResponseDto {
  @ApiProperty({ type: ProjectDetailResponseDto })
  data: ProjectDetailResponseDto[];
}

export class MyProjectListResponseDto {
  @ApiProperty({ example: 1 })
  projectId: number;

  @ApiProperty({ example: '나의 프로젝트' })
  title: string;

  @ApiProperty({ example: '프로젝트 설명' })
  detail: string;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  createDate: Date;

  @ApiProperty({ example: '1개월 미만' })
  progressPeriod: ProjectPeriod;

  @ApiProperty({ example: '2025-02-01T00:00:00.000Z' })
  recruitmentPeriod: Date;

  @ApiProperty({ example: '모집 완료' })
  recruitmentStatus: string;
}

//내가 만든 프로젝트 조회
export class MyProjectListResponse extends ResponseDto {
  @ApiProperty({ type: MyProjectListResponseDto, isArray: true })
  data: MyProjectListResponseDto[];
}

export class ParticipatingProjectListResponseDto {
  @ApiProperty({ example: 1 })
  projectId: number;

  @ApiProperty({ example: '프로젝트 제목' })
  title: string;

  @ApiProperty({ example: '프로젝트 설명' })
  detail: string;

  @ApiProperty({ example: '1개월 미만' })
  progressPeriod: string;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  createDate: Date;

  @ApiProperty({ example: '2025-02-01T00:00:00.000Z' })
  recruitmentPeriod: string;

  @ApiProperty({ example: '모집완료' })
  recruitmentStatus: string;

  @ApiProperty({ example: 1, required: false })
  engineerSupportId?: number;

  @ApiProperty({ example: 1, required: false })
  engineerProposalId?: number;

  @ApiProperty({ example: '제안' })
  currentStatus: string;

  @ApiProperty({ example: false })
  isDeleted: boolean;
}

//참여 중인 프로젝트 조회
export class ParticipatingProjectListResponse extends ResponseDto {
  @ApiProperty({ type: ParticipatingProjectListResponseDto, isArray: true })
  data: ParticipatingProjectListResponseDto[];
}
