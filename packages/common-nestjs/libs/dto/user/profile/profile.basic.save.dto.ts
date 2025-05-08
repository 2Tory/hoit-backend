// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum, dto Imports
import { ProfileStatus } from './../../../../../../apps/core-server/src/modules/profile/enum/profile.status.enum';
import { RequestBasicInfoSaveDto } from './basic.info.save.dto';

// ** Pipe Imports
import { IsEnum, IsString, Length } from 'class-validator';

export class RequestProfileBasicSaveDto extends RequestBasicInfoSaveDto {
  @ApiProperty({
    example: '프로필 제목',
    description: '프로필 제목',
    maxLength: 60,
  })
  @Length(1, 60, {
    message: '프로필 제목은 60자 이내로 작성 부탁드립니다.',
  })
  @IsString()
  profileTitle: string;

  @ApiProperty({
    example: 'https://minio.com/profile/images/aaa.img',
    description: '프로필 이미지 url',
  })
  @IsString()
  profileImage: string;

  @ApiProperty({
    example: ProfileStatus.STUDENT,
    description: '신분',
  })
  @IsEnum(ProfileStatus)
  status: string;

  @ApiProperty({
    example: '간단 소개',
    description: '간단 소개',
    maxLength: 200,
  })
  @Length(1, 200, {
    message: '간단소개는 200자 이내로 작성 부탁드립니다.',
  })
  @IsString()
  detail: string;

  @ApiProperty({
    example: 'https://minio.com/profile/videos/aaa.img',
    description: '비디오 url',
  })
  @IsString()
  video: string;
}
