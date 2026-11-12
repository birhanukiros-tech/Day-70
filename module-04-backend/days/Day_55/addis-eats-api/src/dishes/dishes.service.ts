import type { Dish } from './dish.types.js';
import type { DishRepository } from './dish.repository.js';
import type { RestaurantRepository } from '../restaurants/restaurant.repository.js';

export class DishesService {
    constructor(
        private readonly dishRepository: DishRepository,
        private readonly restaurantRepository: RestaurantRepository,
    ) {}

    findAll(): Dish[] {
        return this.dishRepository.all();
    }

    findOne(id: number): Dish | undefined {
        return this.dishRepository.byId(id);
    }

    create(dish: Dish): Dish {
        const restaurant = this.restaurantRepository.byId(dish.restaurantId);

        if (!restaurant) {
            throw new Error(
                `Restaurant with ID ${dish.restaurantId} does not exist.`,
            );
        }

        return this.dishRepository.create(dish);
    }
}