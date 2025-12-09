// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

// ** Pipe Imports
import { IsDateString, IsEnum, IsString, Matches } from 'class-validator';
import { GenderType } from '../../../enum/user/gender-type.enum';

export class RequestUserSimpleUpdateDto {
  @Expose()
  @ApiProperty({
    example: '이름',
    description: '이름',
  })
  @IsString()
  name: string;

  @ApiProperty({
    example: '010-1234-5678',
    description: '전화번호',
  })
  @IsString({ message: '전화번호는 문자열 형식이어야 합니다.' })
  @Matches(/^010-\d{4}-\d{4}$/, {
    message: '전화번호는 010-xxxx-xxxx 형식이어야 합니다.',
  })
  @Expose()
  phoneNumber: string;

  @ApiProperty({
    example: '2002-01-11',
    description: '생년월일',
  })
  @IsDateString(
    {},
    { message: '생년월일은 날짜 형식(YYYY-MM-DD)으로 작성해주세요.' },
  )
  @Expose()
  birth: Date;
}

export class RequestUserUpdateDto extends RequestUserSimpleUpdateDto {
  @Expose()
  @ApiProperty({
    example: 'Republic of Korea, Seoul',
    description: '활동 지역 (국가, 도시)',
  })
  @IsString()
  country: string;

  @Expose()
  @ApiProperty({ example: GenderType.MALE, description: '성별 (MALE, FEMALE)' })
  @IsEnum(GenderType)
  gender: GenderType;
}
