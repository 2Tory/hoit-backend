import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { IErrorResponse } from 'common-nestjs';

@Catch()
export class MsExceptionFilter implements ExceptionFilter {
  catch(exception: IErrorResponse, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    const errorMessage =
      exception.message || 'An error occurred in USER_SERVICE';

    response.status(exception.statusCode).json({
      statusCode: exception.statusCode,
      message: errorMessage,
      errorCode: exception.errorCode,
    });
  }
}
