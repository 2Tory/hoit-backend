// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsString } from 'class-validator';

export class RequestUserReissueDto {
  @ApiProperty({
    example: '123asdasdpsajdgfkhdasfglajdfh',
    description: 'Refresh token',
  })
  @IsString()
  refreshToken: string;
}
