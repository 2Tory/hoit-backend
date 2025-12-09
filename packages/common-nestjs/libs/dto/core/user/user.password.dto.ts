// ** Swagger Imports
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// ** Pipe Imports
import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class RequestUserPasswordDto {
  @ApiProperty({
    example: '!qwer1234',
    description: '변경할 비밀번호 (8~20자, 영문/숫자/특수문자 포함)',
  })
  @IsString()
  @IsNotEmpty({ message: '비밀번호를 입력해 주세요.' })
  @Matches(
    /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!@#$%^&*()\-_=+[\]{};:'",.<>/?\\|`~])[A-Za-z\d!@#$%^&*()\-_=+[\]{};:'",.<>/?\\|`~]{8,20}$/,
    {
      message: '비밀번호는 8~20자이며, 영문, 숫자, 특수문자를 포함해야 합니다.',
    },
  )
  password: string;

  @ApiPropertyOptional({
    example: '6c1b7f86-1c2a-4b4b-9e67-3e2a1d4c0a8f',
    description: '이메일 인증 성공 시 받은 일회용 token(10분 유효)',
  })
  @IsOptional()
  @IsString()
  resetToken?: string;
}
