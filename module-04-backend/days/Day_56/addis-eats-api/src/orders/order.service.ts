import { Inject, Injectable } from "@nestjs/common";
import type { Area, Order } from "./order.types.js";
import { OrderNotFoundError } from "./order.errors.js";
import type { OrderRepository } from "./order.repository.js";
import type { CreateOrderDto } from "./create-order.dto.js";

@Injectable()
export class OrderService {
    constructor(
        @Inject("ORDER_REPOSITORY")
        private readonly repository: OrderRepository,
    ) {}

    findAll(): Order[] {
        return this.repository.all();
    }

    findByRestaurant(restaurantId: number): Order[] {
        return this.repository
            .all()
            .filter((order) => order.restaurantId === restaurantId);
    }

    create(dto: CreateOrderDto): Order {
        const orders = this.repository.all();

        const nextId =
            orders.reduce(
                (max, order) => Math.max(max, Number(order.id)),
                0,
            ) + 1;

        const order: Order = {
            id: String(nextId),
            restaurantId: dto.restaurantId,
            customerName: dto.customerName,
            area: dto.area,
            status: "pending",
            dishes: [],
            ...(dto.teleBirrPhone
                ? { teleBirrPhone: dto.teleBirrPhone }
                : {}),
            totalPriceSantim: dto.totalSantim,
        };

        return this.repository.create(order);
    }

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