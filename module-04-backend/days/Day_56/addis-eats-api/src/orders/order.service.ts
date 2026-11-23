import { Inject, Injectable } from "@nestjs/common";
import type { Area, Order, OrderStatus } from "./order.types.js";
import { OrderNotFoundError } from "./order.errors.js";
import type { OrderRepository } from "./order.repository.js";
import type { CreateOrderDto } from "./create-order.dto.js";
import type { FindOrdersQuery } from "./find-orders-query.dto.js";
import type { Page } from "./page.js";

@Injectable()
export class OrderService {
    constructor(
        @Inject("ORDER_REPOSITORY")
        private readonly repository: OrderRepository,
    ) {}

    findAll(query?: FindOrdersQuery): Page<Order> {
        const {
            status,
            area,
            limit = 10,
            offset = 0,
            sort = "desc",
        } = query ?? {};

        let orders = this.repository.all();

        if (status) {
            orders = orders.filter((order) => order.status === status);
        }

        if (area) {
            orders = orders.filter((order) => order.area === area);
        }

        orders = [...orders].sort((a, b) => {
            const difference = Number(a.id) - Number(b.id);
            return sort === "asc" ? difference : -difference;
        });

        return this.toPage(orders, limit, offset);
    }

    findByRestaurant(
        restaurantId: number,
        query?: FindOrdersQuery,
    ): Page<Order> {
        let orders = this.repository
            .all()
            .filter((order) => order.restaurantId === restaurantId);

        const { status, area, limit = 10, offset = 0, sort = "desc" } =
            query ?? {};

        if (status) {
            orders = orders.filter((order) => order.status === status);
        }

        if (area) {
            orders = orders.filter((order) => order.area === area);
        }

        orders = [...orders].sort((a, b) => {
            const difference = Number(a.id) - Number(b.id);
            return sort === "asc" ? difference : -difference;
        });

        return this.toPage(orders, limit, offset);
    }

    private toPage(
        orders: Order[],
        limit: number,
        offset: number,
    ): Page<Order> {
        return {
            items: orders.slice(offset, offset + limit),
            total: orders.length,
            limit,
            offset,
        };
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

    updateStatus(id: number, status: OrderStatus): Order {
        const order = this.find(id);

        const updatedOrder: Order = {
            ...order,
            status,
        };

        return this.repository.update(updatedOrder);
    }

    remove(id: number): void {
        this.find(id);
        this.repository.delete(id);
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