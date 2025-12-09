// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsString } from 'class-validator';

export class RequestGoogleLoginDto {
  @ApiProperty({ example: 'admin@example.com', description: '이메일' })
  @IsString()
  email: string;

  @ApiProperty({ example: 'google-oauth-key', description: '구글 인증 키' })
  @IsString()
  googleKey: string;
}
