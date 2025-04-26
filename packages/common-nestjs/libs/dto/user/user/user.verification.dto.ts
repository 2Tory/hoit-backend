// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsString } from 'class-validator';

export class RequestSendVerificationCodeDto {
  @ApiProperty({ example: 'test@test.com', description: '이메일' })
  @IsString()
  email: string;
}
