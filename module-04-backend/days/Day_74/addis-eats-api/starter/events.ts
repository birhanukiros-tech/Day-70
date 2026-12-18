import type { OrderStatus } from '../src/orders/order.types.js';

export const ORDER_STATUS_EVENT = 'order.status';

export type OrderStatusEvent = {
  orderId: string;
  status: OrderStatus;
  at: string;
};
export const DISH_UPDATED_EVENT = 'dish.updated';

export type DishUpdatedEvent = {
  dishId: number;
  restaurantId: number;
  name: string;
  priceSantim: number;
  at: string;
};