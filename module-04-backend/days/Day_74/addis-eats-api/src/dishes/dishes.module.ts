
import { Module } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

import { RestaurantPolicy } from '../common/policies/restaurant.policy.js';
import {
  DishesController,
  RestaurantDishesController,
} from './dishes.controller.js';
import { DishesService } from './dishes.service.js';
import {
  InMemoryDishRepository,
  type DishRepository,
} from './dish.repository.js';
import { SEED_DISHES } from './seed-dishes.js';
import { RestaurantsModule } from '../restaurants/restaurants.module.js';
import type { RestaurantRepository } from '../restaurants/restaurant.repository.js';
import { DishPolicy } from '../common/policies/dish.policy.js';
import { DishPolicyGuard } from '../common/guards/dish-policy.guard.js';

@Module({
  imports: [RestaurantsModule],
  controllers: [
    DishesController,
    RestaurantDishesController,
  ],
  providers: [
    DishPolicy,
    DishPolicyGuard,
    RestaurantPolicy,
    {
      provide: 'DISH_REPOSITORY',
      useFactory: () => new InMemoryDishRepository(SEED_DISHES),
    },
    {
      provide: DishesService,
      useFactory: (
        dishRepository: DishRepository,
        restaurantRepository: RestaurantRepository,
        eventEmitter: EventEmitter2,
      ) =>
        new DishesService(
          dishRepository,
          restaurantRepository,
          eventEmitter,
        ),
      inject: [
        'DISH_REPOSITORY',
        'RESTAURANT_REPOSITORY',
        EventEmitter2,
      ],
    },
  ],
  exports: ['DISH_REPOSITORY'],
})
export class DishesModule {}
