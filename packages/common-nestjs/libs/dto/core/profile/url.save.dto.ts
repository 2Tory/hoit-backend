// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum Imports
import { EmploymentStatus } from '../../../../../../apps/core-server/src/modules/profile/enum/profile.employment-status.enum';

// ** Pipe Imports
import { IsArray, IsBoolean, IsDateString, IsEnum, IsNumber, IsOptional, IsString, Length, Matches } from 'class-validator';

export class RequestUrlSaveDto {
  @ApiProperty({
    example: 'url 명',
    description: 'url 명',
  })
  @IsString()
  profileUrlName: string;

  @ApiProperty({
    example: 'www.github.com',
    description: 'url 주소',
  })
  @IsString()
  profileUrl: string;

}