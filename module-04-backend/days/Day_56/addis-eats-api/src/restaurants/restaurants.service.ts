import { Inject, Injectable } from '@nestjs/common';
import type { Restaurant } from './restaurant.types.js';
import type { RestaurantRepository } from './restaurant.repository.js';
import { RestaurantNotFoundError } from './restaurant.errors.js';
import type { FindRestaurantsQuery } from './find-restaurants-query.dto.js';
import type { Page } from '../orders/page.js';

@Injectable()
export class RestaurantsService {
    constructor(
        @Inject('RESTAURANT_REPOSITORY')
        private readonly repository: RestaurantRepository,
    ) {}

    findAll(query?: FindRestaurantsQuery): Page<Restaurant> {
        const {
            area,
            limit = 10,
            offset = 0,
        } = query ?? {};

        let restaurants = this.repository.all();

        if (area) {
            restaurants = restaurants.filter(
                (restaurant) => restaurant.area === area,
            );
        }

        const total = restaurants.length;

        return {
            items: restaurants.slice(offset, offset + limit),
            total,
            limit,
            offset,
        };
    }

    findOne(id: number): Restaurant {
        const restaurant = this.repository.byId(id);

        if (!restaurant) {
            throw new RestaurantNotFoundError(id);
        }

        return restaurant;
    }

    create(restaurant: Restaurant): Restaurant {
        return this.repository.create(restaurant);
    }
}