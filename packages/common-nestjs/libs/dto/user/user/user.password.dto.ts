// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsOptional, IsString } from 'class-validator';

export class RequestUserPasswordDto {
  @ApiProperty({ example: '1234', description: '변경할 비밀번호' })
  @IsString()
  password: string;
}
