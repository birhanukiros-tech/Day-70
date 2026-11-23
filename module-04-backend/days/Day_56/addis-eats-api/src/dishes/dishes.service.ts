
import { NotFoundException } from '@nestjs/common';

import type { Dish } from './dish.types.js';
import type { DishRepository } from './dish.repository.js';
import type { RestaurantRepository } from '../restaurants/restaurant.repository.js';
import type { FindDishesQuery } from './find-dishes-query.dto.js';
import type { Page } from '../orders/page.js';

export class DishesService {
    constructor(
        private readonly dishRepository: DishRepository,
        private readonly restaurantRepository: RestaurantRepository,
    ) {}

    findAll(query?: FindDishesQuery): Page<Dish> {
        const {
            limit = 10,
            offset = 0,
            minPrice,
            maxPrice,
        } = query ?? {};

        let dishes = this.dishRepository.all();

        if (minPrice !== undefined) {
            dishes = dishes.filter(
                (dish) => dish.priceSantim >= minPrice,
            );
        }

        if (maxPrice !== undefined) {
            dishes = dishes.filter(
                (dish) => dish.priceSantim <= maxPrice,
            );
        }

        return this.toPage(dishes, limit, offset);
    }

    findByRestaurant(
        restaurantId: number,
        query?: FindDishesQuery,
    ): Page<Dish> {
        const restaurant = this.restaurantRepository.byId(restaurantId);

        if (!restaurant) {
            throw new NotFoundException(
                `Restaurant with ID ${restaurantId} was not found.`,
            );
        }

        const {
            limit = 10,
            offset = 0,
            minPrice,
            maxPrice,
        } = query ?? {};

        let dishes = this.dishRepository
            .all()
            .filter((dish) => dish.restaurantId === restaurantId);

        if (minPrice !== undefined) {
            dishes = dishes.filter(
                (dish) => dish.priceSantim >= minPrice,
            );
        }

        if (maxPrice !== undefined) {
            dishes = dishes.filter(
                (dish) => dish.priceSantim <= maxPrice,
            );
        }

        return this.toPage(dishes, limit, offset);
    }

    private toPage(
        dishes: Dish[],
        limit: number,
        offset: number,
    ): Page<Dish> {
        return {
            items: dishes.slice(offset, offset + limit),
            total: dishes.length,
            limit,
            offset,
        };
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
