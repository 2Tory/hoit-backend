import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { IErrorResponse } from 'common-nestjs';

@Catch()
export class MsExceptionFilter implements ExceptionFilter {
  catch(exception: IErrorResponse, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    const res = exception.response ?? exception;

    const errorMessage = res.message || 'An error occurred in USER_SERVICE';

    response.status(res?.statusCode || 500).json({
      statusCode: res?.statusCode,
      message: errorMessage,
      errorCode: exception?.errorCode || res?.statusCode || 500,
    });
  }
}
