import { Injectable } from '@nestjs/common';
import type { Role } from '../../users/users.service.js';

export interface DishUser {
  id: number;
  roles: Role[];
  restaurantId?: number;
}

export interface DishResource {
  restaurantId: number;
}

@Injectable()
export class DishPolicy {
  can(user: DishUser, dish: DishResource): boolean {
    if (user.roles.includes('staff')) {
      return true;
    }

    return (
      user.roles.includes('restaurant') &&
      user.restaurantId === dish.restaurantId
    );
  }
}