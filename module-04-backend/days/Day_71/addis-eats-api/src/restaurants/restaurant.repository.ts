import type { Restaurant } from "./restaurant.types.js";

export interface RestaurantRepository {
    byId(id: number): Restaurant | undefined;
    all(): Restaurant[];
    create(restaurant: Restaurant): Restaurant;
}

export class InMemoryRestaurantRepository implements RestaurantRepository {
    private readonly restaurants = new Map<number, Restaurant>();

    constructor(initialRestaurants: Restaurant[] = []) {
        for (const restaurant of initialRestaurants) {
            this.restaurants.set(restaurant.id, restaurant);
        }
    }

    byId(id: number): Restaurant | undefined {
        return this.restaurants.get(id);
    }

    all(): Restaurant[] {
        return Array.from(this.restaurants.values());
    }

    create(restaurant: Restaurant): Restaurant {
        this.restaurants.set(restaurant.id, restaurant);
        return restaurant;
    }
}