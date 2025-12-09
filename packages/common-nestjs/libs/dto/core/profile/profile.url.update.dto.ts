// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum Imports
import { RequestProfileUrlSaveDto } from './profile.url.save.dto';

// ** Pipe Imports
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class RequestProfileUrlUpdateDto extends RequestProfileUrlSaveDto {
  @ApiProperty({
    example: 1,
    description: 'url Id (기존 데이터가 있을 경우)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  profileUrlId: number;

  @ApiProperty({
    example: false,
    description: '삭제 여부',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isDeleted: boolean;
}
