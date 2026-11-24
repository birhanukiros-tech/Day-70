
import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable, tap } from 'rxjs';

interface RequestWithId extends Request {
  requestId?: string;
}

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    const request = context.switchToHttp().getRequest<RequestWithId>();

    const method = request.method;
    const path = request.originalUrl;
    const controller = context.getClass().name;
    const handler = context.getHandler().name;
    const requestId = request.requestId ?? 'unknown';

    const startTime = Date.now();

    const logRequest = (outcome: string) => {
      const duration = Date.now() - startTime;

      this.logger.log(
        `${method} ${path} ${controller}.${handler} ${outcome} ${duration}ms requestId=${requestId}`,
      );
    };

    return next.handle().pipe(
      tap({
        next: () => logRequest('SUCCESS'),
        error: () => logRequest('FAILURE'),
      }),
    );
  }
}
