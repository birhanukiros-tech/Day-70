
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';

import { OrderService, TRANSITIONS } from './order.service.js';
import type { Order, OrderStatus } from './order.types.js';
import type { OrderRepository } from './order.repository.js';
import type { DishRepository } from '../dishes/dish.repository.js';
import type { PinoLogger } from 'nestjs-pino';
import type { NotificationsService } from '../email/notifications.service.js';
import type { EventEmitter2 } from '@nestjs/event-emitter';
import { ORDER_STATUS_EVENT } from '../../starter/events.js';

describe('OrderService - Day 72 order creation', () => {
    let service: OrderService;
    let createdOrder: Order | undefined;

    const dishes = [
        { id: 1, restaurantId: 1, name: 'Doro Wot', priceSantim: 35000 },
        { id: 2, restaurantId: 1, name: 'Special Tibs', priceSantim: 42000 },
        { id: 3, restaurantId: 2, name: 'Kitfo', priceSantim: 45000 },
    ];

    const orderRepository = {
        byId: vi.fn(),
        all: vi.fn(() => []),
        create: vi.fn((order: Order) => {
            createdOrder = order;
            return order;
        }),
        update: vi.fn((order: Order) => order),
        delete: vi.fn(() => true),
    } satisfies OrderRepository;

    const dishRepository = {
        byId: vi.fn((id: number) => dishes.find((dish) => dish.id === id)),
        all: vi.fn(() => dishes),
        create: vi.fn((dish) => dish),
        update: vi.fn((dish) => dish),
    } satisfies DishRepository;

    const logger = {
        setContext: vi.fn(),
        info: vi.fn(),
    };

    const notificationsService = {
        orderPlaced: vi.fn().mockResolvedValue(undefined),
    };

    const eventEmitter = {
        emit: vi.fn(),
    };

    beforeEach(() => {
        vi.clearAllMocks();
        createdOrder = undefined;

        service = new OrderService(
            orderRepository,
            logger as unknown as PinoLogger,
            notificationsService as unknown as NotificationsService,
            eventEmitter as unknown as EventEmitter2,
            dishRepository,
        );
    });

    it('calculates the total from actual dish prices', () => {
        const order = service.create(
            {
                customerName: 'Birhanu',
                area: 'Bole',
                restaurantId: 1,
                dishIds: [1, 2],
            },
            10,
        );

        expect(order.totalPriceSantim).toBe(77000);
        expect(order.dishes).toHaveLength(2);
        expect(order.dishes[0].priceSantim).toBe(35000);
        expect(order.dishes[1].priceSantim).toBe(42000);
    });

    it('rejects a dish that does not exist', () => {
        expect(() =>
            service.create(
                {
                    customerName: 'Birhanu',
                    area: 'Bole',
                    restaurantId: 1,
                    dishIds: [999],
                },
                10,
            ),
        ).toThrow(BadRequestException);
    });

    it('rejects dishes from another restaurant', () => {
        expect(() =>
            service.create(
                {
                    customerName: 'Birhanu',
                    area: 'Bole',
                    restaurantId: 1,
                    dishIds: [3],
                },
                10,
            ),
        ).toThrow(BadRequestException);
    });

    it('stores dish prices as an order-time snapshot', () => {
        const order = service.create(
            {
                customerName: 'Birhanu',
                area: 'Bole',
                restaurantId: 1,
                dishIds: [1],
            },
            10,
        );

        dishes[0].priceSantim = 50000;

        expect(order.dishes[0].priceSantim).toBe(35000);
        expect(createdOrder?.totalPriceSantim).toBe(35000);

        dishes[0].priceSantim = 35000;
    });
});

describe('Order status transitions - Day 72', () => {
    const statuses: OrderStatus[] = [
        'pending',
        'preparing',
        'ready',
        'on_the_way',
        'delivered',
        'cancelled',
    ];

    const statusPairs = statuses.flatMap((from) =>
        statuses.map((to) => ({ from, to })),
    );

    it.each(statusPairs)(
        '$from -> $to is enforced by OrderService',
        ({ from, to }) => {
            const order: Order = {
                id: '1',
                restaurantId: 1,
                customerId: 10,
                customerName: 'Test Customer',
                area: 'Bole',
                status: from,
                dishes: [{ name: 'Doro Wot', priceSantim: 35000 }],
                totalPriceSantim: 35000,
            };

            const repository = {
                byId: vi.fn().mockReturnValue(order),
                update: vi.fn((updated: Order) => updated),
            };

            const service = new OrderService(
                repository as unknown as OrderRepository,
                { setContext: vi.fn(), info: vi.fn() } as unknown as PinoLogger,
                { orderPlaced: vi.fn() } as unknown as NotificationsService,
                { emit: vi.fn() } as unknown as EventEmitter2,
                {} as DishRepository,
            );

            const allowed = TRANSITIONS[from].includes(to);

            if (allowed) {
                const result = service.updateStatus(1, to);

                expect(result.status).toBe(to);
                expect(repository.update).toHaveBeenCalled();
            } else {
                expect(() => service.updateStatus(1, to)).toThrow();
                expect(repository.update).not.toHaveBeenCalled();
            }
        },
    );

    it('covers all 36 possible status combinations', () => {
        expect(statusPairs).toHaveLength(36);
    });

    it('emits the order status event exactly once after a successful update', () => {
        const order: Order = {
            id: '1',
            restaurantId: 1,
            customerId: 10,
            customerName: 'Test Customer',
            area: 'Bole',
            status: 'pending',
            dishes: [{ name: 'Doro Wot', priceSantim: 35000 }],
            totalPriceSantim: 35000,
        };

        const repository = {
            byId: vi.fn().mockReturnValue(order),
            update: vi.fn((updated: Order) => updated),
        };

        const eventEmitter = {
            emit: vi.fn(),
        };

        const service = new OrderService(
            repository as unknown as OrderRepository,
            { setContext: vi.fn(), info: vi.fn() } as unknown as PinoLogger,
            { orderPlaced: vi.fn() } as unknown as NotificationsService,
            eventEmitter as unknown as EventEmitter2,
            {} as DishRepository,
        );

        service.updateStatus(1, 'preparing');

        expect(eventEmitter.emit).toHaveBeenCalledTimes(1);
        expect(eventEmitter.emit).toHaveBeenCalledWith(
            ORDER_STATUS_EVENT,
            expect.objectContaining({
                orderId: '1',
                status: 'preparing',
                at: expect.any(String),
            }),
        );
    });

    it('does not emit an event for an invalid status transition', () => {
        const order: Order = {
            id: '1',
            restaurantId: 1,
            customerId: 10,
            customerName: 'Test Customer',
            area: 'Bole',
            status: 'pending',
            dishes: [{ name: 'Doro Wot', priceSantim: 35000 }],
            totalPriceSantim: 35000,
        };

        const repository = {
            byId: vi.fn().mockReturnValue(order),
            update: vi.fn((updated: Order) => updated),
        };

        const eventEmitter = {
            emit: vi.fn(),
        };

        const service = new OrderService(
            repository as unknown as OrderRepository,
            { setContext: vi.fn(), info: vi.fn() } as unknown as PinoLogger,
            { orderPlaced: vi.fn() } as unknown as NotificationsService,
            eventEmitter as unknown as EventEmitter2,
            {} as DishRepository,
        );

        expect(() => service.updateStatus(1, 'delivered')).toThrow();
        expect(eventEmitter.emit).not.toHaveBeenCalled();
    });
});
