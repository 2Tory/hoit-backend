// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum, dto Imports

// ** Pipe Imports
import { EmploymentStatus } from '../../../enum/profile/profile.employment-status.enum';
import { Expose } from 'class-transformer';

export class CareerResponseDto {
  @Expose()
  @ApiProperty({ example: 1, description: '경력Id' })
  careerId: number;

  @Expose()
  @ApiProperty({
    example: '회사명',
    description: '회사명',
  })
  company: string;

  @Expose()
  @ApiProperty({
    example: '2020-01',
    description: '재직 시작일',
  })
  startCareer: string;

  @Expose()
  @ApiProperty({
    example: '2022-12',
    description: '재직 종료일',
  })
  endCareer: string;

  @Expose()
  @ApiProperty({
    example: EmploymentStatus.RESIGNED,
    description: '재직여부',
  })
  employmentStatus: EmploymentStatus;
}
