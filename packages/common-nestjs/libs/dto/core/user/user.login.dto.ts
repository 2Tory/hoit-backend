// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

// ** Pipe Imports
import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class RequestUserLoginDto {
  @ApiProperty({
    example: 'mars@naver.com',
    description: '사용자 이메일',
  })
  @IsString()
  @IsNotEmpty({ message: '이메일을 입력해 주세요.' })
  email: string;

  @ApiProperty({
    example: 'mars1234!@',
    description: '비밀번호 (8~20자, 영문/숫자/특수문자 포함)',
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
}
