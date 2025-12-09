// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

// ** enum Imports

// ** Pipe Imports
import { IsString } from 'class-validator';

export class ProfileUrlResponseDto {
  @Expose()
  @ApiProperty({ example: 1, description: '프로필 url ID' })
  profileUrlId: number;
  @Expose()
  @ApiProperty({
    example: 'url 명',
    description: 'url 명',
  })
  profileUrlName: string;

  @Expose()
  @ApiProperty({
    example: 'www.github.com',
    description: 'url 주소',
  })
  profileUrl: string;
}
