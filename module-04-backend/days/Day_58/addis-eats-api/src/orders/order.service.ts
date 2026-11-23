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
            sort = ["-id"],
        } = query ?? {};

        let orders = this.repository.all();

        if (status?.length) {
            orders = orders.filter((order) =>
                status.some(
                    (value) =>
                        value.toLowerCase() === order.status.toLowerCase(),
                ),
            );
        }

        if (area?.length) {
            orders = orders.filter((order) => area.includes(order.area));
        }

        orders = this.sortOrders(orders, sort);

        return this.toPage(orders, limit, offset);
    }

    findByRestaurant(
        restaurantId: number,
        query?: FindOrdersQuery,
    ): Page<Order> {
        let orders = this.repository
            .all()
            .filter((order) => order.restaurantId === restaurantId);

        const {
            status,
            area,
            limit = 10,
            offset = 0,
            sort = ["-id"],
        } = query ?? {};

        if (status?.length) {
            orders = orders.filter((order) =>
                status.some(
                    (value) =>
                        value.toLowerCase() === order.status.toLowerCase(),
                ),
            );
        }

        if (area?.length) {
            orders = orders.filter((order) => area.includes(order.area));
        }

        orders = this.sortOrders(orders, sort);

        return this.toPage(orders, limit, offset);
    }

    private sortOrders(
        orders: Order[],
        sort: string | string[],
    ): Order[] {
        const sortFields = Array.isArray(sort) ? sort : [sort];

        return [...orders].sort((a, b) => {
            for (const field of sortFields) {
                const descending = field.startsWith("-");
                const key = descending ? field.slice(1) : field;

                let difference = 0;

                switch (key) {
                    case "id":
                        difference = Number(a.id) - Number(b.id);
                        break;

                    case "totalSantim":
                    case "totalPriceSantim":
                        difference =
                            a.totalPriceSantim - b.totalPriceSantim;
                        break;

                    case "restaurantId":
                        difference = a.restaurantId - b.restaurantId;
                        break;

                    case "area":
                        difference = a.area.localeCompare(b.area);
                        break;

                    case "status":
                        difference = a.status.localeCompare(b.status);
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
        const order = this.repository.byId(id);

        if (order) {
            this.repository.delete(id);
        }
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