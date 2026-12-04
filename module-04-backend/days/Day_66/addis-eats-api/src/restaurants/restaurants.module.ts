import { Module, forwardRef } from '@nestjs/common';

import { RestaurantsController } from './restaurants.controller.js';
import { RestaurantsService } from './restaurants.service.js';
import { InMemoryRestaurantRepository } from './restaurant.repository.js';
import { SEED_RESTAURANTS } from './seed-restaurants.js';

import { OrdersModule } from '../orders/orders.module.js';

@Module({
  imports: [
    forwardRef(() => OrdersModule),
  ],
  controllers: [RestaurantsController],
  providers: [
    RestaurantsService,
    {
      provide: 'RESTAURANT_REPOSITORY',
      useFactory: () =>
        new InMemoryRestaurantRepository(SEED_RESTAURANTS),
    },
  ],
  exports: [
    'RESTAURANT_REPOSITORY',
    RestaurantsService,
  ],
})
export class RestaurantsModule {}