import type { Dish } from './dish.types.js';

export interface DishRepository {
    byId(id: number): Dish | undefined;
    all(): Dish[];
    create(dish: Dish): Dish;
    update(dish: Dish): Dish;
}

export class InMemoryDishRepository implements DishRepository {
    private readonly dishes = new Map<number, Dish>();

    constructor(initialDishes: Dish[] = []) {
        for (const dish of initialDishes) {
            this.dishes.set(dish.id, dish);
        }
    }

    byId(id: number): Dish | undefined {
        return this.dishes.get(id);
    }

    all(): Dish[] {
        return Array.from(this.dishes.values());
    }

    create(dish: Dish): Dish {
        this.dishes.set(dish.id, dish);
        return dish;
    }
    update(dish: Dish): Dish {
    this.dishes.set(dish.id, dish);
    return dish;
}
}