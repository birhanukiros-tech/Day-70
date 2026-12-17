import { Injectable } from '@nestjs/common';
import type { Role } from '../../users/users.service.js';

export interface RestaurantUser {
  id: number;
  roles: Role[];
  restaurantId?: number;
}

export interface RestaurantResource {
  id: number;
}

@Injectable()
export class RestaurantPolicy {
  canManage(
    user: RestaurantUser,
    restaurant: RestaurantResource,
  ): boolean {
    if (user.roles.includes('staff')) {
      return true;
    }

    return (
      user.roles.includes('restaurant') &&
      user.restaurantId === restaurant.id
    );
  }
}