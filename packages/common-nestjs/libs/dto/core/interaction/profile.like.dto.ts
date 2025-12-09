// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsNumber } from 'class-validator';

export class RequestProfileLikeDto {
  @ApiProperty({ example: 1, description: '프로필 id' })
  @IsNumber()
  profileId: number;
}
