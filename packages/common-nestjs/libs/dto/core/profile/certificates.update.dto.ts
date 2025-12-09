// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Dto Imports
import { RequestCertificatesSaveDto } from './certificates.save.dto';

// ** Pipe Imports
import { IsBoolean, IsNumber, IsOptional, IsString, Matches, } from 'class-validator';

export class RequestCertificatesUpdateDto extends RequestCertificatesSaveDto{
  @ApiProperty({
    example: 1,
    description: '자격증 Id (기존 데이터가 있을 경우)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  certificateId: number;

  @ApiProperty({
    example: false,
    description: '삭제 여부',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isDeleted: boolean;
}
