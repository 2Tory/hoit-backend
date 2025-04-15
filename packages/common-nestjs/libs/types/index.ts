import { Request } from '@nestjs/common';

export interface JwtPayload {
  userId: number;
  email: string;
  iat?: number;
  exp?: number;
}

export interface CommonResponseType<T = any> {
  statusCode: number;
  message: string;
  data?: T;
  count?: number;
}

export interface IRequest extends Request {
  user?: JwtPayload;
}
export interface IToken {
  accessToken: string;
  refreshToken: string;
}

export abstract class ResponseDto {
  statusCode: number;
  message: string;
}

export abstract class ListResponseDataDto {
  public readonly count: number;
}
