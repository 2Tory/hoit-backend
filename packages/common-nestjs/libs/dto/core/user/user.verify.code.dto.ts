// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsString } from 'class-validator';

export class RequestVerifyCodeDto {
  @ApiProperty({ example: 'test@test.com', description: '이메일' })
  @IsString()
  email: string;

  @ApiProperty({ example: 'code', description: '인증번호' })
  @IsString()
  code: string;
}
