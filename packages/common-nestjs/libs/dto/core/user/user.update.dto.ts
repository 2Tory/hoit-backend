// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

// ** Pipe Imports
import { IsDateString, IsEnum, IsString } from 'class-validator';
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
    example: '010-1111-2222',
    description: '핸드폰번호',
  })
  @IsString()
  @Expose()
  phoneNumber: string;

  @ApiProperty({
    example: '2002-01-11',
    description: '생년월일',
  })
  @IsDateString()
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
