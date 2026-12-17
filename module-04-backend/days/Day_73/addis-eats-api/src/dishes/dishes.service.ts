import { NotFoundException } from '@nestjs/common';


import type { Dish } from './dish.types.js';
import type { DishRepository } from './dish.repository.js';
import type { RestaurantRepository } from '../restaurants/restaurant.repository.js';
import type { FindDishesQuery } from './find-dishes-query.dto.js';
import type { Page } from '../orders/page.js';

import type { UpdateDishDto } from './update-dish.dto.js';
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
            sort,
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

        dishes = this.sortDishes(dishes, sort);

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
            sort,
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

        dishes = this.sortDishes(dishes, sort);

        return this.toPage(dishes, limit, offset);
    }

    private sortDishes(
        dishes: Dish[],
        sort?: string[],
    ): Dish[] {
        if (!sort?.length) {
            return dishes;
        }

        return [...dishes].sort((a, b) => {
            for (const field of sort) {
                const descending = field.startsWith('-');
                const key = descending ? field.slice(1) : field;

                let difference = 0;

                switch (key) {
                    case 'id':
                        difference = a.id - b.id;
                        break;
                    case 'name':
                        difference = a.name.localeCompare(b.name);
                        break;
                    case 'priceSantim':
                        difference = a.priceSantim - b.priceSantim;
                        break;
                    case 'restaurantId':
                        difference = a.restaurantId - b.restaurantId;
                        break;
                    default:
                        continue;
                }

                if (difference !== 0) {
                    return descending ? -difference : difference;
                }
            }

            return 0;
        });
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
    update(id: number, dto: UpdateDishDto): Dish {
    const existingDish = this.dishRepository.byId(id);

    if (!existingDish) {
        throw new NotFoundException(
            `Dish with ID ${id} was not found.`,
        );
    }

    const updatedDish: Dish = {
        ...existingDish,
        ...dto,
    };

    return this.dishRepository.update(updatedDish);
}
}