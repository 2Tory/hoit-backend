// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum Imports
import { ProfileLevel } from './../../../../../../apps/core-server/src/modules/profile/enum/profile.level.enum';

// ** Pipe Imports
import { IsEnum, IsString } from 'class-validator';

export class RequestStackSaveDto {
  @ApiProperty({
    example: '스택명',
    description: '스택명',
  })
  @IsString()
  stack: string;

  @ApiProperty({
    example: ProfileLevel.ADVANCED,
    description: '스택 레벨',
    enum: ProfileLevel,
  })
  @IsEnum(ProfileLevel, { message: '스택 레벨은 유요한 값이어야합니다.' })
  level: ProfileLevel;
}