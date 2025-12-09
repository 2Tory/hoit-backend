// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

// ** Pipe Imports

export class ProfilePositionResponseDto {
  @Expose()
  @ApiProperty({ example: 1, description: '프로필 포지션 ID' })
  profilePositionId: number;

  @Expose()
  @ApiProperty({
    example: '기획',
    description: '포지션',
  })
  position: string;
}