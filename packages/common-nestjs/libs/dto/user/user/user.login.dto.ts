// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsOptional, IsString } from 'class-validator';

export class RequestUserLoginDto {
  @ApiProperty({ example: 'admin@gmail.com', description: 'User email' })
  @IsString()
  email: string;

  @ApiProperty({ example: '1234', description: 'User password' })
  @IsString()
  password: string;

  @ApiProperty({ example: 'google-key-123456', description: 'google-key', required: false})
  @IsString()
  @IsOptional()
  googleKey: string;
}
