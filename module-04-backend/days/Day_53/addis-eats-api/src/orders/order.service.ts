import type { Area, Order } from "./order.types.js";
import { OrderNotFoundError } from "./order.errors.js";
import type { OrderRepository } from "./order.repository.js";

export class OrderService {
    constructor(
        private readonly repository: OrderRepository,
    ) {}

    find(id: number): Order {
        const order = this.repository.byId(id);

        if (!order) {
            throw new OrderNotFoundError(String(id));
        }

        return order;
    }

    feesByArea(): Record<Area, number> {
        return {
            Bole: 2500,
            Kazanchis: 2000,
            Piyassa: 3000,
            Saris: 3500,
        };
    }

    summarise<K extends keyof Order>(key: K): Order[K][] {
        return this.repository.all().map((order) => order[key]);
    }
}