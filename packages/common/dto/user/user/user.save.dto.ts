// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsString } from 'class-validator';

export default class RequestUserSaveDto {
  @ApiProperty({ example: 'test@test.com', description: '이메일' })
  @IsString()
  email: string;

  @ApiProperty({ example: '1234', description: '비밀번호' })
  @IsString()
  password: string;
}
