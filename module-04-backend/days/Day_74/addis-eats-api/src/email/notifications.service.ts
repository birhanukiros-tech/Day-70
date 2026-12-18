
import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';

import type { Order } from '../orders/order.types.js';
import type { OrderStatusEvent } from '../../starter/events.js';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectQueue('notifications')
    private readonly notificationsQueue: Queue,
  ) {}

  async orderPlaced(
    order: Order,
    requestId?: string,
  ): Promise<void> {
    const orderId = String(order.id);

    try {
      await this.notificationsQueue.add(
        'order-confirmation',
        {
          order,
          ...(requestId ? { requestId } : {}),
        },
        {
          jobId: `order-confirmation-${orderId}`,
          attempts: 5,
          backoff: { type: 'exponential', delay: 1000 },
          removeOnComplete: { age: 7 * 24 * 60 * 60 },
        },
      );

      this.logger.log(
        `Order confirmation job queued orderId=${orderId} requestId=${requestId ?? 'unknown'}`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Could not queue confirmation for order ${orderId}: ${message}`,
      );
    }
  }

  async orderStatusChanged(
    order: Order,
    event: OrderStatusEvent,
  ): Promise<void> {
    try {
      await this.notificationsQueue.add(
        'order-status-changed',
        {
          order,
          status: event.status,
          at: event.at,
        },
        {
          jobId: `order-status-${event.orderId}-${event.status}`,
          attempts: 5,
          backoff: { type: 'exponential', delay: 1000 },
          removeOnComplete: { age: 7 * 24 * 60 * 60 },
        },
      );

      this.logger.log(
        `Status notification queued for order ${event.orderId}: ${event.status}`,
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(
        `Could not queue status notification for order ${event.orderId}: ${message}`,
      );
    }
  }
}
