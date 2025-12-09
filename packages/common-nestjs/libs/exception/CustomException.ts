import {
  BadRequestException as BadRequest,
  NotFoundException as NotFound,
} from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { IErrorResponse } from '../types/api';

export abstract class CustomRpcException extends RpcException {
  abstract getError(): IErrorResponse;
}

export class NotFoundException extends CustomRpcException {
  private errorCode: number;
  constructor(message: string, errorCode?: number) {
    super({
      statusCode: 404,
      message,
    });
    this.errorCode = errorCode ?? 404;
  }

  getError(): IErrorResponse {
    return {
      statusCode: 404,
      message: this.message,
      errorCode: this.errorCode,
    };
  }
}

export class ConflictException extends CustomRpcException{
  private errorCode: number;
  constructor(message: string, errorCode?: number){
    super({
      statusCode: 409,
      message,
    });
    this. errorCode = errorCode ?? 409;
  }
  getError(): IErrorResponse {
      return {
        statusCode: 409,
        message: this.message,
        errorCode: this.errorCode
      }
  }
}

export class BadRequestException extends CustomRpcException {
  private errorCode: number;
  constructor(message: string, errorCode?: number) {
    super({
      statusCode: 400,
      message,
    });
    this.errorCode = errorCode ?? 400;
  }

  getError(): IErrorResponse {
    return {
      statusCode: 400,
      message: this.message,
      errorCode: this.errorCode,
    };
  }
}

export class ForbiddenException extends CustomRpcException {
  private errorCode: number;
  constructor(message: string, errorCode?: number) {
    super({
      statusCode: 403,
      message,
    });
    this.errorCode = errorCode ?? 403;
  }

  getError(): IErrorResponse {
    return {
      statusCode: 403,
      message: this.message,
      errorCode: this.errorCode,
    };
  }
}

export class InternalServerErrorException extends CustomRpcException {
  private errorCode: number;
  constructor(message: string, errorCode?: number) {
    super({
      statusCode: 500,
      message,
    });
    this.errorCode = errorCode ?? 500;
  }

  getError(): IErrorResponse {
    return {
      statusCode: 500,
      message: this.message,
      errorCode: this.errorCode,
    };
  }
}
