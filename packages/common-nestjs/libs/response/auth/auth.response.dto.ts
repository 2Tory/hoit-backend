// ** Swagger Imports
import { ApiProperty } from '@nestjs/swagger';

import { ResponseDto } from '../../types/index';

export class TokenDto {
  @ApiProperty({
    example: 'easdasdeasdasdejk',
    description: 'Access Token',
  })
  accessToken: string;

  @ApiProperty({
    example: 'ewrwerwerwerwer',
    description: 'Refresh Token',
  })
  refreshToken: string;
}

export class LoginDto {
  @ApiProperty({
    example: 'inhoo23@naver.com',
    description: '유저의 이메일',
  })
  email: string;

  @ApiProperty({
    example: 1,
    description: 'User ID',
  })
  userId: number;

  @ApiProperty({
    type: TokenDto,
    description: '토큰',
  })
  token: TokenDto;
}

// ** POST : /api/v1/auth/login
export class LoginResponseDto extends ResponseDto {
  @ApiProperty({
    type: LoginDto,
    description: '응답 데이터',
  })
  data: LoginDto;
}
