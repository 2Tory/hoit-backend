// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum, dto Imports
import { EmploymentStatus } from '../../../enum/profile/profile.employment-status.enum';
import { RequestCareerSaveDto } from './career.save.dto';

// ** Pipe Imports
import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export class RequestCareerUpdateDto extends RequestCareerSaveDto {
  @ApiProperty({
    example: 1,
    description: '경력 Id (기존 데이터가 있을 경우)',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  careerId: number;

  @ApiProperty({
    example: false,
    description: '삭제 여부',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isDeleted: boolean;
}
