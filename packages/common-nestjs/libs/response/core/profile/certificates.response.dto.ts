// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

// ** Pipe Imports

export class CertificatesResponseDto {
  @Expose()
  @ApiProperty({ example: 1, description: '자격증ID' })
  certificateId: number;

  @Expose()
  @ApiProperty({
    example: '자격증명',
    description: '자격증명',
  })
  certificateName: string;

  @Expose()
  @ApiProperty({
    example: '2022-12',
    description: '자격증 취득 년월',
  })
  acquisitionDate: string;
}