import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Socket } from 'socket.io';

import type { AuthUser } from '../../src/common/policies/order.policy.js';
import type { JwtPayload } from '../../src/auth/strategies/jwt.strategy.js';

@Injectable()
export class WsAuthService {
  constructor(private readonly jwtService: JwtService) {}

  async authenticate(client: Socket): Promise<AuthUser> {
    const token = client.handshake.auth?.token;

    if (typeof token !== 'string' || !token) {
      throw new Error('Unauthorized');
    }

    const payload = await this.jwtService.verifyAsync<JwtPayload>(
      token,
      { algorithms: ['HS256'] },
    );

    if (
      !Number.isInteger(payload.sub) ||
      typeof payload.email !== 'string' ||
      !Array.isArray(payload.roles)
    ) {
      throw new Error('Unauthorized');
    }

    return {
      id: payload.sub,
      roles: payload.roles,
      ...(payload.restaurantId !== undefined
        ? { restaurantId: payload.restaurantId }
        : {}),
    };
  }
}