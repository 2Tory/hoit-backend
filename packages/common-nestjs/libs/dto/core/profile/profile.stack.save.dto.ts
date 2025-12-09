// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum Imports
import { ProfileLevel } from '../../../enum/profile/profile.level.enum'

// ** Pipe Imports
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export class RequestProfileStackSaveDto {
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

  @ApiProperty({
    example: ProfileLevel.ADVANCED,
    description: '스택 레벨',
    enum: ProfileLevel,
  })
  @IsEnum(ProfileLevel, { message: '스택 레벨은 유요한 값이어야합니다.' })
  level: ProfileLevel;
}
