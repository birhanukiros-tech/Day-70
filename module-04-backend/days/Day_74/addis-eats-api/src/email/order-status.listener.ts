
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  ORDER_STATUS_EVENT,
  type OrderStatusEvent,
} from '../../starter/events.js';

import { OrderService } from '../orders/order.service.js';
import { NotificationsService } from './notifications.service.js';

@Injectable()
export class OrderStatusListener {
  private readonly logger = new Logger(OrderStatusListener.name);

  constructor(
    private readonly ordersService: OrderService,
    private readonly notificationsService: NotificationsService,
  ) {}

  @OnEvent(ORDER_STATUS_EVENT)
  async handleOrderStatusChanged(event: OrderStatusEvent): Promise<void> {
    try {
      const order = this.ordersService.find(Number(event.orderId));

      await this.notificationsService.orderStatusChanged(order, event);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Failed to process status event for order ${event.orderId}: ${message}`,
      );
    }
  }
}
