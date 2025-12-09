// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsString } from 'class-validator';

export class RequestUserValidatePasswordDto {
  @ApiProperty({ example: '1234', description: '비밀번호' })
  @IsString()
  password: string;
}
