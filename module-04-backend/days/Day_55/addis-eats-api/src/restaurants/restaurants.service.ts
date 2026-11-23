import { Inject, Injectable } from '@nestjs/common';
import type { Restaurant } from './restaurant.types.js';
import type { Area } from '../orders/order.types.js';
import type { RestaurantRepository } from './restaurant.repository.js';
import { RestaurantNotFoundError } from './restaurant.errors.js';

@Injectable()
export class RestaurantsService {
    constructor(
        @Inject('RESTAURANT_REPOSITORY')
        private readonly repository: RestaurantRepository,
    ) {}

    findAll(area?: Area): Restaurant[] {
        const restaurants = this.repository.all();

        if (!area) {
            return restaurants;
        }

        return restaurants.filter(
            (restaurant) => restaurant.area === area,
        );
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