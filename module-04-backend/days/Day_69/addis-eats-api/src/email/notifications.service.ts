import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';

import type { Order } from '../orders/order.types.js';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectQueue('notifications')
    private readonly notificationsQueue: Queue,
  ) {}

  async orderPlaced(order: Order): Promise<void> {
    const orderId = String(order.id);

    try {
      await this.notificationsQueue.add(
        'order-confirmation',
        { order },
        {
          jobId: `order-confirmation-${orderId}`,
          attempts: 5,
          backoff: {
            type: 'exponential',
            delay: 1000,
          },
          removeOnComplete: {
            age: 7 * 24 * 60 * 60,
          },
        },
      );

      this.logger.log(
        `Order confirmation job queued for order ${orderId}`,
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : String(error);

      this.logger.error(
        `Could not queue confirmation for order ${orderId}: ${message}`,
      );
    }
  }
}