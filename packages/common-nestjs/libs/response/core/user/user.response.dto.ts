// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { GenderType } from '../../../enum/user/gender-type.enum';
import { Expose } from 'class-transformer';
import { ResponseDto } from '../../../types';

export class UserInfoDto {
  @Expose()
  @ApiProperty({ example: 'test@test.com', description: '이메일' })
  email: string;

  @Expose()
  @ApiProperty({ example: '홍길동', description: '이름' })
  name: string;

  @Expose()
  @ApiProperty({ example: '01012345678', description: '전화번호' })
  phoneNumber: string;

  @Expose()
  @ApiProperty({ example: '2025-01-01', description: '생년월일' })
  birth: Date;

  @Expose()
  @ApiProperty({
    example: 'Republic of Korea, Seoul',
    description: '활동 지역 (국가, 도시)',
  })
  country: string;

  @Expose()
  @ApiProperty({ example: 'MALE', description: '성별 (MALE, FEMALE)' })
  gender: GenderType;

  @Expose()
  @ApiProperty({
    example: 'https://minio.com/profile/images/aaa.img',
    description: '프로필 이미지 URL',
    nullable: true,
  })
  profileImage?: string | null;
}

// ** GET : /api/v1/user
export class UserResponseDto extends ResponseDto {
  @ApiProperty({
    type: UserInfoDto,
    description: '응답 데이터',
  })
  data: UserInfoDto;
}

// ** GET : /api/v1/user
export class UserResponseDto extends ResponseDto {
  @ApiProperty({
    type: UserInfoDto,
    description: '응답 데이터',
  })
  data: UserInfoDto;
}