import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiResponse, ShowType } from '../interfaces/response.interface';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse = exception.getResponse();
    const errorMessage =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : (exceptionResponse as any).message || exception.message;

    // 根据状态码设置 showType
    let showType = ShowType.ERROR_MESSAGE;
    if (status === 401) {
      showType = ShowType.REDIRECT;
    } else if (status === 403) {
      showType = ShowType.WARN_MESSAGE;
    }

    const result: ApiResponse = {
      success: false,
      errorCode: String(status),
      errorMessage: Array.isArray(errorMessage)
        ? errorMessage.join('; ')
        : errorMessage,
      showType,
      host: request.hostname,
    };

    response.status(status).json(result);
  }
}
