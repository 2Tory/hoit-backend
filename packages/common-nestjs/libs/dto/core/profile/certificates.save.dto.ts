// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsString, Length, Matches } from 'class-validator';

export class RequestCertificatesSaveDto {
  @ApiProperty({
    example: '자격증명',
    description: '자격증명',
  })
  @IsString()
  certificateName: string;

  @ApiProperty({
    example: '2022-12',
    description: '자격증 취득 년월',
  })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: '자격증 취득일은 YYYY-MM 형식이어야 합니다.',
  })
  @Length(7)
  @IsString()
  acquisitionDate: string;
}