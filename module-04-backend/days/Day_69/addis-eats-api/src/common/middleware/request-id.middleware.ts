
import { Injectable, type NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const existingId = req.headers['x-request-id'];
    const requestId =
      (Array.isArray(existingId) ? existingId[0] : existingId)?.trim() ||
      randomUUID();

    req.headers['x-request-id'] = requestId;

    (req as Request & { requestId: string }).requestId = requestId;

    res.setHeader('x-request-id', requestId);

    next();
  }
}
