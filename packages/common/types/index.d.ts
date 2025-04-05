export interface JwtPayload {
  userId: number;
  email: string;
  iat?: number;
  exp?: number;
}

export interface CommonResponseType {
  statusCode: number;
  message: string;
  data?: T;
  count?: number;
}

export interface IToken {
  accessToken: string;
  refreshToken: string;
}

export abstract class ResponseDto {
  @ApiProperty({ example: 200, description: 'HTTP 상태 코드' })
  statusCode: number;

  @ApiProperty({
    description: '응답 메시지',
    example: '성공적으로 요청을 수행하였습니다.',
  })
  message: string;
}

export abstract class ListResponseDataDto {
  @ApiProperty({ description: '데이터 개수', example: 2 })
  public readonly count: number;
}
