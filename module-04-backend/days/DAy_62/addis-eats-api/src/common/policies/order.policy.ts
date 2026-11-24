
import { Injectable } from '@nestjs/common';
import { Role } from '../../users/users.service.js';

export type OrderAction = 'read' | 'cancel' | 'updateStatus';

export interface AuthUser {
  id: number;
  roles: Role[];
  restaurantId?: number;
}

export interface OrderResource {
  customerId: number;
  courierId?: number;
  restaurantId: number;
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
          order.courierId === user.id ||
          (user.roles.includes('restaurant') &&
            order.restaurantId === user.restaurantId)
        );

      case 'cancel':
        return (
          order.customerId === user.id &&
          order.status === 'pending'
        );

      case 'updateStatus':
        return (
          order.courierId === user.id &&
          ['preparing', 'ready', 'on_the_way'].includes(order.status)
        );

      default: {
        const unreachable: never = action;
        return unreachable;
      }
    }
  }
}
