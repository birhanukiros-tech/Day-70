import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { RestaurantNotFoundError } from '../../restaurants/restaurant.errors.js';
import { InvalidTransitionError } from '../../orders/order.errors.js';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response = context.getResponse<Response>();
    const request = context.getRequest<Request>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let error = 'Internal Server Error';
    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();

      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object') {
        const body = exceptionResponse as {
          error?: string;
          message?: string | string[];
        };

        error =
          statusCode === HttpStatus.TOO_MANY_REQUESTS
            ? 'Too Many Requests'
            : (body.error ?? HttpStatus[statusCode]);
        message = body.message ?? exception.message;
      }
    } else if (exception instanceof RestaurantNotFoundError) {
      statusCode = HttpStatus.NOT_FOUND;
      error = 'Not Found';
      message = exception.message;
    } else if (exception instanceof InvalidTransitionError) {
      statusCode = HttpStatus.CONFLICT;
      error = 'Conflict';
      message = exception.message;
    }

    if (statusCode === HttpStatus.TOO_MANY_REQUESTS) {
      response.setHeader('Retry-After', '60');
    }

    if (statusCode >= 500) {
      this.logger.error(
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const requestId = response.getHeader('x-request-id');
    const normalizedRequestId =
      typeof requestId === 'string' ? requestId : null;

    response.status(statusCode).json({
      statusCode,
      error,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
      requestId: normalizedRequestId,
    });
  }
}
