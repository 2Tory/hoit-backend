import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ProjectInternalRequestDto {
  @ApiProperty({
    description: '프로젝트 UID',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: true,
  })
  @IsString()
  @IsNotEmpty({ message: '프로젝트 UID는 필수입니다.' })
  projectUid: string;
}
