// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** enum Imports

// ** Pipe Imports
import { IsString } from 'class-validator';

export class RequestProfileUrlSaveDto {
  @ApiProperty({
    example: 'url 명',
    description: 'url 명',
  })
  @IsString()
  profileUrlName: string;

  @ApiProperty({
    example: 'www.github.com',
    description: 'url 주소',
  })
  @IsString()
  profileUrl: string;
}
