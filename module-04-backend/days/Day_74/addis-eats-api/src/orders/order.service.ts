
import {
  Inject,
  Injectable,
  BadRequestException,
} from '@nestjs/common';

import type { Area, Order, OrderStatus } from './order.types.js';
import {
  OrderNotFoundError,
  InvalidTransitionError,
} from './order.errors.js';

import type { OrderRepository } from './order.repository.js';
import type { CreateOrderDto } from './create-order.dto.js';
import type { FindOrdersQuery } from './find-orders-query.dto.js';
import type { Page } from './page.js';
import type { AuthUser } from '../common/policies/order.policy.js';
import type { DishRepository } from '../dishes/dish.repository.js';

import { PinoLogger } from 'nestjs-pino';
import { NotificationsService } from '../email/notifications.service.js';
import { EventEmitter2 } from '@nestjs/event-emitter';

import {
  ORDER_STATUS_EVENT,
  type OrderStatusEvent,
} from '../../starter/events.js';

export const TRANSITIONS: Record<
  OrderStatus,
  readonly OrderStatus[]
> = {
  pending: ['preparing', 'cancelled'],
  preparing: ['ready', 'on_the_way', 'cancelled'],
  ready: ['on_the_way', 'cancelled'],
  on_the_way: ['delivered'],
  delivered: [],
  cancelled: [],
};

@Injectable()
export class OrderService {
  constructor(
    @Inject('ORDER_REPOSITORY')
    private readonly repository: OrderRepository,
    private readonly logger: PinoLogger,
    private readonly notificationsService: NotificationsService,
    private readonly eventEmitter: EventEmitter2,
    @Inject('DISH_REPOSITORY')
    private readonly dishRepository: DishRepository,
  ) {
    this.logger.setContext(OrderService.name);
  }

  findAll(query?: FindOrdersQuery): Page<Order> {
    return this.filterOrders(this.repository.all(), query);
  }

  findAllForUser(
    user: AuthUser,
    query?: FindOrdersQuery,
  ): Page<Order> {
    let orders = this.repository.all();

    if (user.roles.includes('staff')) {
      // Staff can see all orders.
    } else if (user.roles.includes('restaurant')) {
      orders = orders.filter(
        (order) => order.restaurantId === user.restaurantId,
      );
    } else if (user.roles.includes('courier')) {
      orders = orders.filter(
        (order) => order.courierId === user.id,
      );
    } else {
      orders = orders.filter(
        (order) => order.customerId === user.id,
      );
    }

    return this.filterOrders(orders, query);
  }

  private filterOrders(
    orders: Order[],
    query?: FindOrdersQuery,
  ): Page<Order> {
    const {
      status,
      area,
      limit = 10,
      offset = 0,
      sort = ['-id'],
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

  findByRestaurant(
    restaurantId: number,
    query?: FindOrdersQuery,
  ): Page<Order> {
    const orders = this.repository
      .all()
      .filter((order) => order.restaurantId === restaurantId);

    return this.filterOrders(orders, query);
  }

  private sortOrders(
    orders: Order[],
    sort: string | string[],
  ): Order[] {
    const sortFields = Array.isArray(sort) ? sort : [sort];

    return [...orders].sort((a, b) => {
      for (const field of sortFields) {
        const descending = field.startsWith('-');
        const key = descending ? field.slice(1) : field;

        let difference = 0;

        switch (key) {
          case 'id':
            difference = Number(a.id) - Number(b.id);
            break;
          case 'totalSantim':
          case 'totalPriceSantim':
            difference = a.totalPriceSantim - b.totalPriceSantim;
            break;
          case 'restaurantId':
            difference = a.restaurantId - b.restaurantId;
            break;
          case 'area':
            difference = a.area.localeCompare(b.area);
            break;
          case 'status':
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

  create(
    dto: CreateOrderDto,
    customerId: number,
    requestId?: string,
  ): Order {
    const selectedDishes = dto.dishIds.map((dishId) => {
      const dish = this.dishRepository.byId(dishId);

      if (!dish) {
        throw new BadRequestException(
          `Dish ${dishId} does not exist`,
        );
      }

      if (dish.restaurantId !== dto.restaurantId) {
        throw new BadRequestException(
          `Dish ${dishId} does not belong to restaurant ${dto.restaurantId}`,
        );
      }

      return {
        name: dish.name,
        priceSantim: dish.priceSantim,
      };
    });

    const totalPriceSantim = selectedDishes.reduce(
      (total, dish) => total + dish.priceSantim,
      0,
    );

    const orders = this.repository.all();

    const nextId =
      orders.reduce(
        (max, order) => Math.max(max, Number(order.id)),
        0,
      ) + 1;

    const order: Order = {
      id: String(nextId),
      restaurantId: dto.restaurantId,
      customerId,
      customerName: dto.customerName,
      area: dto.area,
      status: 'pending',
      dishes: selectedDishes,
      ...(dto.teleBirrPhone
        ? { teleBirrPhone: dto.teleBirrPhone }
        : {}),
      totalPriceSantim,
    };

    const createdOrder = this.repository.create(order);

    this.logger.info(
      {
        orderId: createdOrder.id,
        restaurantId: createdOrder.restaurantId,
        customerId: createdOrder.customerId,
        area: createdOrder.area,
        requestId: requestId ?? 'unknown',
      },
      'Order created',
    );

    void this.notificationsService.orderPlaced(
      createdOrder,
      requestId,
    );

    return createdOrder;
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
    const allowed = TRANSITIONS[order.status];

    if (!allowed.includes(status)) {
      throw new InvalidTransitionError(order.status, status);
    }

    const updatedOrder: Order = {
      ...order,
      status,
    };

    const savedOrder = this.repository.update(updatedOrder);

    const event: OrderStatusEvent = {
      orderId: savedOrder.id,
      status: savedOrder.status,
      at: new Date().toISOString(),
    };

    this.eventEmitter.emit(ORDER_STATUS_EVENT, event);

    return savedOrder;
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
