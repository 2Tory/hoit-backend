// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum, dto Imports
import { EmploymentStatus } from '../../../../../../apps/core-server/src/modules/profile/enum/profile.employment-status.enum';

// ** Pipe Imports
import { IsEnum, IsString, Matches } from 'class-validator';

export class RequestExperienceSaveDto {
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
  @IsString()
  startCareer: string;

  @ApiProperty({
    example: '2022-12',
    description: '재직 종료일',
  })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: '활동일자는 YYYY-MM 형식이어야 합니다.',
  })
  @IsString()
  endCareer: string;

  @ApiProperty({
    example: EmploymentStatus.RESIGNED,
    description: '재직여부',
    enum: EmploymentStatus,
  })
  @IsEnum(EmploymentStatus, { message: '재직여부는 유요한 값이어야합니다.' })
  employmentStatus: EmploymentStatus;
}
