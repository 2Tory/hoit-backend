// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { ResponseDto } from '../../../types';
import { IsEnum, IsString } from 'class-validator';
import { ProfileLevel } from '../../../enum/profile/profile.level.enum';

export class TabsDto {
  @ApiProperty({ example: true, description: '프로필 등록 여부' })
  profileState: boolean;

  @ApiProperty({ example: 2, description: '내 포트폴리오 개수' })
  portfolioCount: number;

  @ApiProperty({
    example: 2,
    description: '프로필, 프로젝트 관심목록 개수',
  })
  likeCount: number;
}

export class StackDto {
  @ApiProperty({
    example: '스택명',
    description: '스택명',
  })
  @IsString()
  stack: string;

  @ApiProperty({
    example: ProfileLevel.ADVANCED,
    description: '스택 레벨',
    enum: ProfileLevel,
  })
  @IsEnum(ProfileLevel)
  level: ProfileLevel;
}

export class CareerDto {
  @ApiProperty({ example: 4, description: '경력(년)' })
  years: number;

  @ApiProperty({ example: 3, description: '경력(개월)' })
  months: number;
}

export class SpecDto {
  @ApiProperty({
    example: '동양미래 이스트턴월드퓨처 컴퍼니',
    description: '현재 재직 중인 회사명',
    nullable: true,
  })
  company: string | null;

  @ApiProperty({ type: CareerDto, description: '경력(년,월)' })
  career: CareerDto;

  @ApiProperty({
    type: [String],
    example: ['프론트', '백엔드'],
    description: '개발 포지션',
  })
  positions: string[];

  @ApiProperty({
    type: [StackDto],
    example: [
      { stack: 'Java', level: ProfileLevel.ADVANCED },
      { stack: 'React', level: ProfileLevel.INTERMEDIATE },
    ],
    description: '기술 스택',
  })
  stacks: StackDto[];
}

export class UserSpecDto {
  @ApiProperty({ type: TabsDto })
  tabs: TabsDto;

  @ApiProperty({ type: SpecDto, nullable: true })
  spec: SpecDto | null;
}

export class UserSpecResponseDto extends ResponseDto {
  @ApiProperty({ type: UserSpecDto, description: '응답 데이터' })
  data: UserSpecDto;
}
