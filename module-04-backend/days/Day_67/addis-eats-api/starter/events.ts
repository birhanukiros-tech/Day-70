import type { OrderStatus } from '../src/orders/order.types.js';

export const ORDER_STATUS_EVENT = 'order.status';

export type OrderStatusEvent = {
  orderId: string;
  status: OrderStatus;
  at: string;
};