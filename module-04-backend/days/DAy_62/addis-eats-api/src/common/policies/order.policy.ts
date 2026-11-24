
import { Injectable } from '@nestjs/common';

import { Role } from '../../users/users.service.js';

export type OrderAction = 'read' | 'cancel' | 'updateStatus';

export interface AuthUser {
  id: number;
  roles: Role[];
}

export interface OrderResource {
  customerId: number;
  courierId?: number;
  status: string;
}

@Injectable()
export class OrderPolicy {
  can(
    user: AuthUser,
    action: OrderAction,
    order: OrderResource,
  ): boolean {
    if (user.roles.includes('staff')) {
      return true;
    }

    switch (action) {
      case 'read':
        return (
          order.customerId === user.id ||
          order.courierId === user.id
        );

      case 'cancel':
        return (
          order.customerId === user.id &&
          order.status === 'PENDING'
        );

      case 'updateStatus':
        return (
          order.courierId === user.id &&
          ['PREPARING', 'ON_THE_WAY'].includes(order.status)
        );

      default: {
        const unreachable: never = action;
        return unreachable;
      }
    }
  }
}
