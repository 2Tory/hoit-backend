// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

// ** Pipe Imports

export class AwardsResponseDto {
  @Expose()
  @ApiProperty({ example: 1, description: '수상ID' })
  awardsId: number;

  @Expose()
  @ApiProperty({
    example: '수상명',
    description: '수상명',
  })
  awards: string;

  @Expose()
  @ApiProperty({
    example: '수상 내용',
    description: '수상 내용',
  })
  awardsDetail: string;

  @Expose()
  @ApiProperty({
    example: '수상 기관',
    description: '수상 기관',
  })
  awardsOrganization: string;

  @Expose()
  @ApiProperty({
    example: '2022-12',
    description: '수상일자',
  })
  awardsDate: string;
}
