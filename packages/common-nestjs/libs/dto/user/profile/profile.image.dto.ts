// ** Swagger Imports
import { ApiConsumes, ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsOptional } from 'class-validator';

export class RequestProfileImageDto {
  @ApiProperty({ type: 'string', format: 'binary', description: '프로필 이미지' })
  @IsOptional()
  profileImage: any;
}
