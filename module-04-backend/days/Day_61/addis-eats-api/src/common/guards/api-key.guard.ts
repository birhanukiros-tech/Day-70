
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const providedKey = request.headers['x-api-key'];
    const expectedKey = process.env.API_KEY;

    if (!providedKey) {
      throw new UnauthorizedException('API key is required.');
    }

    if (!expectedKey) {
      throw new Error('API_KEY environment variable is not configured.');
    }

    if (providedKey !== expectedKey) {
      throw new ForbiddenException('Invalid API key.');
    }

    return true;
  }
}
