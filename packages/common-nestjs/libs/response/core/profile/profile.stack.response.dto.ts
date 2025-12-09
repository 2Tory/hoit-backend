// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum Imports
import { ProfileLevel } from '../../../enum/profile/profile.level.enum'

// ** Pipe Imports
import { IsEnum, IsString } from 'class-validator';
import { Expose } from 'class-transformer';

export class ProfileStackResponseDto {
  @Expose()
  @ApiProperty({ example: 1, description: '프로필 스택 ID' })
  profileStackId: number;

  @Expose()
  @ApiProperty({ example: 1, description: '스택 ID' })
  stackId: number;

  @Expose()
  @ApiProperty({
    example: '스택명',
    description: '스택명',
  })
  @IsString()
  stack: string;

  @Expose()
  @ApiProperty({
    example: ProfileLevel.ADVANCED,
    description: '스택 레벨',
    enum: ProfileLevel,
  })
  @IsEnum(ProfileLevel, { message: '스택 레벨은 유요한 값이어야합니다.' })
  level: ProfileLevel;
}
