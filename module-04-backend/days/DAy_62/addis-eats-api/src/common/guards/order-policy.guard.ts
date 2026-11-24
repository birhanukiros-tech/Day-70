
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

import { OrdersService } from '../../orders/orders.service.js';
import {
  OrderPolicy,
  OrderResource,
  AuthUser,
  OrderAction,
} from '../policies/order.policy.js';
import { POLICY_KEY } from '../decorators/check-policy.decorator.js';

interface PolicyRequest extends Request {
  user: AuthUser;
  order?: OrderResource;
}

@Injectable()
export class OrderPolicyGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly orders: OrdersService,
    private readonly policy: OrderPolicy,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const action = this.reflector.get<OrderAction>(
      POLICY_KEY,
      context.getHandler(),
    );

    if (!action) return true;

    const request = context.switchToHttp().getRequest<PolicyRequest>();
    const orderId = Number(request.params.id);

    const order = await this.orders.findOne(orderId);

    if (!this.policy.can(request.user, action, order)) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    request.order = order;
    return true;
  }
}
