// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum, dto Imports

// ** Pipe Imports
import { IsEnum, IsOptional, IsString, Length, Matches } from 'class-validator';
import { EmploymentStatus } from '../../../enum/profile/profile.employment-status.enum';

export class RequestCareerSaveDto {
  @ApiProperty({
    example: '회사명',
    description: '회사명',
  })
  @IsString()
  company: string;

  @ApiProperty({
    example: '2020-01',
    description: '재직 시작일',
  })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: '활동일자는 YYYY-MM 형식이어야 합니다.',
  })
  @Length(7)
  @IsString()
  startCareer: string;

  @ApiProperty({
    example: '2022-12',
    description: '재직 종료일',
    required: false,
  })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: '활동일자는 YYYY-MM 형식이어야 합니다.',
  })
  @Length(7)
  @IsString()
  @IsOptional()
  endCareer: string;

  @ApiProperty({
    example: EmploymentStatus.RESIGNED,
    description: '재직여부',
    enum: EmploymentStatus,
    required: true,
  })
  @IsOptional()
  @IsEnum(EmploymentStatus, { message: '재직여부는 유요한 값이어야합니다.' })
  employmentStatus: EmploymentStatus;
}
