// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class RequestProfileImageDto {
  @ApiProperty({
    description: '미니오에 저장된 이미지 URL',
    example: 'https://minio.admin.com/bucket/image.jpg',
  })
  @IsString()
  @IsNotEmpty()
  profileImage: string;
}
