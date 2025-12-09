// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

import { ResponseDto } from '../../../types/index';
import { UserInfoDto } from '../user/user.response.dto';
import { ProfileStatus } from '../../../enum/profile/profile.status.enum';
import { ProfileStackResponseDto } from './profile.stack.response.dto';
import { AwardsResponseDto } from './awards.response.dto';
import { CertificatesResponseDto } from './certificates.response.dto';
import { ActivityResponseDto } from './activity.response.dto';
import { InterestedResponseDto } from './interested.response.dto';
import { ProfileUrlResponseDto } from './profile.url.response.dto';
import { ProfilePositionResponseDto } from './profile.position.response.dto';
import { Expose } from 'class-transformer';
import { CareerResponseDto } from './career.response.dto';

export class ProfileBasicDto extends UserInfoDto {
  @ApiProperty({ example: 1, description: '프로필 ID' })
  @Expose()
  profileId: number;

  @ApiProperty({
    example: '프로필 제목',
    description: '프로필 제목',
  })
  @Expose()
  profileTitle: string;

  @ApiProperty({
    example: 'https://minio.com/profile/images/aaa.img',
    description: '프로필 이미지 url',
  })
  @Expose()
  profileImage: string;

  @ApiProperty({
    example: [ProfileStatus.STUDENT, ProfileStatus.OFFICE_WORKER],
    description: '신분 (배열)',
  })
  @Expose()
  status: ProfileStatus[];

  @ApiProperty({
    example: '간단 소개',
    description: '간단 소개',
  })
  @Expose()
  detail: string;

  @ApiProperty({
    example: 'https://minio.com/profile/videos/aaa.img',
    description: '비디오 url',
  })
  @Expose()
  video: string;
}

export class ProfileDto extends ProfileBasicDto {
  @ApiProperty({
    description: '사용자 포지션 정보 목록',
    type: [ProfilePositionResponseDto],
  })
  positions: ProfilePositionResponseDto[];

  @ApiProperty({
    description: '사용자 경력 정보 목록',
    type: [CareerResponseDto],
  })
  careers: CareerResponseDto[];

  @ApiProperty({
    description: '사용자 스택 정보 목록',
    type: [ProfileStackResponseDto],
  })
  stacks: ProfileStackResponseDto[];

  @ApiProperty({
    description: '사용자 수상 정보 목록',
    type: [AwardsResponseDto],
  })
  awards: AwardsResponseDto[];

  @Expose()
  @ApiProperty({
    description: '사용자 자격증 정보 목록',
    type: [CertificatesResponseDto],
  })
  certificates: CertificatesResponseDto[];

  @Expose()
  @ApiProperty({
    description: '사용자 활동 정보 목록',
    type: [ActivityResponseDto],
  })
  activityHistories: ActivityResponseDto[];

  @Expose()
  @ApiProperty({
    description: '관심분야',
    type: [InterestedResponseDto],
  })
  interested: InterestedResponseDto[];

  @Expose()
  @ApiProperty({
    description: 'url 정보 목록',
    type: [ProfileUrlResponseDto],
  })
  urls: ProfileUrlResponseDto[];
}

// ** POST, PATCH : /api/v1/profile
export class ProfileResponseDto extends ResponseDto {
  @ApiProperty({
    type: ProfileDto,
    description: '응답 데이터',
  })
  data: ProfileDto;
}


export class ProfilesResponseDto extends ResponseDto {
  @ApiProperty({
    type: ProfileDto,
    description: '응답 데이터',
  })
  data: ProfileDto[];
}
