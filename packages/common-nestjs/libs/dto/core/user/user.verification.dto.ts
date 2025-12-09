// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class RequestSendVerificationCodeDto {
  @ApiProperty({
    example: 'admin@gmail.com',
    description: '이메일',
  })
  @IsEmail({}, { message: '올바른 이메일 형식이 아닙니다.' })
  @IsNotEmpty({ message: '이메일을 입력해 주세요.' })
  email: string;
}
