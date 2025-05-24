// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum Imports
import { ProfileLevel } from '../../../enum/profile/profile.level.enum'

// ** Pipe Imports
import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class RequestPortfolioStackSaveDto {
  @ApiProperty({
    example: 1,
    description: '스택ID',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  stackId: number;

  @ApiProperty({
    example: '스택명',
    description: '스택명',
    required: false
  })
  @IsString()
  @IsOptional()
  stack: string;

}

export class RequestPortfolioStackUpdateDto extends RequestPortfolioStackSaveDto {
  @ApiProperty({
    example: false,
    description: '삭제 여부',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isDeleted: boolean;
}
