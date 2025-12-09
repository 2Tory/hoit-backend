// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum, dto Imports
import { ProfileStatus } from '../../../enum/profile/profile.status.enum'; 
import { RequestUserSimpleUpdateDto, RequestUserUpdateDto } from '../user/user.update.dto'; 


// ** Pipe Imports
import { IsArray, IsEnum, IsNumber, IsOptional, IsString, Length } from 'class-validator';

export class RequestProfileBasicUpdateDto extends RequestUserSimpleUpdateDto {
  @ApiProperty({ example: 1, description: '프로필 Id' })
  @IsNumber()
  profileId: number;

  @ApiProperty({
    example: '프로필 제목',
    description: '프로필 제목',
    maxLength: 60,
  })
  @Length(1, 60, {
    message: '프로필 제목은 60자 이내로 작성 부탁드립니다.',
  })
  @IsString({ message: 'profileTitle은 문자열이어야 합니다.' })
  profileTitle: string;

  @ApiProperty({
    example: 'https://minio.com/profile/images/aaa.img',
    description: '프로필 이미지 url',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'profileImage 주소를 입력해주세요.' })
  profileImage: string;

  @ApiProperty({
    example: [ProfileStatus.STUDENT, ProfileStatus.OFFICE_WORKER],
    description: '신분 (배열)',
  })
  @IsArray({ message: '현재 직업상태를 선택해주세요.' })
  @IsEnum(ProfileStatus, {
    each: true,
    message:
      '회원 상태는 유효한 값이어야 합니다.(학생, 프리랜서, 직장인, 무직)',
  })
  status: ProfileStatus[];

  @ApiProperty({
    example: '간단 소개',
    description: '간단 소개',
    maxLength: 200,
  })
  @Length(1, 200, {
    message: '간단소개는 200자 이내로 작성 부탁드립니다.',
  })
  @IsString({ message: '소개글은 문자열이어야 합니다.' })
  detail: string;

  @ApiProperty({
    example: 'https://minio.com/profile/videos/aaa.img',
    description: '비디오 url',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'video 주소를 입력해주세요.' })
  video: string;
}
