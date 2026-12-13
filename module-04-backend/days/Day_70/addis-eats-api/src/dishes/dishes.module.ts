import { Module } from '@nestjs/common';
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

@Module({
    imports: [RestaurantsModule],
    controllers: [
        DishesController,
        RestaurantDishesController,
    ],
    providers: [
        {
            provide: 'DISH_REPOSITORY',
            useFactory: () => new InMemoryDishRepository(SEED_DISHES),
        },
        {
            provide: DishesService,
            useFactory: (
                dishRepository: DishRepository,
                restaurantRepository: RestaurantRepository,
            ) => new DishesService(dishRepository, restaurantRepository),
            inject: ['DISH_REPOSITORY', 'RESTAURANT_REPOSITORY'],
        },
    ],
    exports: ['DISH_REPOSITORY'],
})
export class DishesModule {}