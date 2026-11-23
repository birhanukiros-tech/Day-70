import type { Order } from "./order.types.js";

export interface OrderRepository {
    byId(id: number): Order | undefined;
    all(): Order[];
    create(order: Order): Order;
    update(order: Order): Order;
    delete(id: number): boolean;
}

export class InMemoryOrderRepository implements OrderRepository {
    private readonly orders = new Map<number, Order>();

    constructor(initialOrders: Order[] = []) {
        for (const order of initialOrders) {
            this.orders.set(Number(order.id), order);
        }
    }

    byId(id: number): Order | undefined {
        return this.orders.get(id);
    }

    all(): Order[] {
        return Array.from(this.orders.values());
    }

    create(order: Order): Order {
        this.orders.set(Number(order.id), order);
        return order;
    }

    update(order: Order): Order {
        this.orders.set(Number(order.id), order);
        return order;
    }

    delete(id: number): boolean {
        return this.orders.delete(id);
    }
}