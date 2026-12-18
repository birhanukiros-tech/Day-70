import {
  CanActivate,
  ExecutionContext,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';

import { DishesService } from '../../dishes/dishes.service.js';
import {
  DishPolicy,
  type DishUser,
  type DishResource,
} from '../policies/dish.policy.js';
import { DISH_POLICY_KEY } from '../decorators/check-dish-policy.decorator.js';

interface DishPolicyRequest extends Request {
  user: DishUser;
  dish?: DishResource;
}

@Injectable()
export class DishPolicyGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly dishes: DishesService,
    private readonly policy: DishPolicy,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const action = this.reflector.get<string>(
      DISH_POLICY_KEY,
      context.getHandler(),
    );

    if (action !== 'update') {
      return true;
    }

    const request =
      context.switchToHttp().getRequest<DishPolicyRequest>();

    const dishId = Number(request.params['id']);
    const dish = this.dishes.findOne(dishId);

    if (!dish || !this.policy.can(request.user, dish)) {
      throw new NotFoundException(`Dish ${dishId} not found`);
    }

    request.dish = dish;
    return true;
  }
}