// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsBoolean, IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';
import { GenderType } from '../../../enum/user/gender-type.enum';

export class RequestUserSaveDto {
  @ApiProperty({ example: 'test@test.com', description: '이메일' })
  @IsString()
  email: string;

  @ApiProperty({ example: '1234', description: '비밀번호' })
  @IsString()
  password: string;

  @ApiProperty({ example: '홍길동', description: '이름' })
  @IsString()
  name: string;

  @ApiProperty({ example: '01012345678', description: '전화번호' })
  @IsString()
  phoneNumber: string;

  @ApiProperty({ example: '2025-01-01', description: '생년월일' })
  @IsDateString()
  birth: Date;

  @ApiProperty({ example: 'https://example.com/image.jpg', description: '프로필 이미지 URL', required: false })
  @IsOptional()
  @IsString()
  profileImage?: string;

  @ApiProperty({ example: 'Republic of Korea, Seoul', description: '활동 지역 (국가, 도시)' })
  @IsString()
  country: string;

  @ApiProperty({ example: GenderType.MALE, description: '성별 (MALE, FEMALE)' })
  @IsEnum(GenderType)
  gender: GenderType;

  @ApiProperty({ example: true, description: '서비스 약관 동의 여부' })
  @IsBoolean()
  conditions: boolean;

  @ApiProperty({ example: true, description: '개인정보 처리방침 동의 여부' })
  @IsBoolean()
  course: boolean;

  @ApiProperty({ example: 'google-key-123456', required: false, description: '구글 로그인 사용자일 경우만' })
  @IsOptional()
  @IsString()
  googleKey?: string;
}
