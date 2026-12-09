
import { Logger } from '@nestjs/common';
import {
  OnWorkerEvent,
  Processor,
  WorkerHost,
} from '@nestjs/bullmq';
import type { Job } from 'bullmq';

import { UsersService } from '../users/users.service.js';
import { RestaurantsService } from '../restaurants/restaurants.service.js';
import type { Order } from '../orders/order.types.js';

import {
  MAILER_SERVICE,
  type MailerService,
} from './mailer.service.js';
import { Inject } from '@nestjs/common';

import {
  orderConfirmationHtml,
  orderConfirmationText,
} from './templates/order-confirmation.template.js';

import { formatEtb } from './format-etb.js';

type NotificationJob = {
  order: Order;
};

@Processor('notifications')
export class NotificationsProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationsProcessor.name);

  constructor(
    @Inject(MAILER_SERVICE)
    private readonly mailer: MailerService,
    private readonly usersService: UsersService,
    private readonly restaurantsService: RestaurantsService,
  ) {
    super();
  }

  async process(job: Job<NotificationJob>): Promise<void> {
    const order = job.data.order;
    const orderId = String(order.id);

    const progress = job.progress;

    if (
      typeof progress === 'object' &&
      progress !== null &&
      'notificationSent' in progress &&
      progress.notificationSent === true
    ) {
      this.logger.warn(`Duplicate notification skipped for order ${orderId}`);
      return;
    }

    const customer = this.usersService.findById(order.customerId);

    if (!customer) {
      throw new Error(`Customer ${order.customerId} not found`);
    }

    const restaurant = this.restaurantsService.findOne(order.restaurantId);

    const data = {
      order,
      restaurantName: restaurant.name,
    };

    await this.mailer.send({
      to: customer.email,
      subject: `Order from ${restaurant.name} confirmed - ${formatEtb(order.totalPriceSantim)}`,
      html: orderConfirmationHtml(data),
      text: orderConfirmationText(data),
    });

    await job.updateProgress({
      notificationSent: true,
      sentAt: new Date().toISOString(),
    });

    this.logger.log(`Order confirmation sent for order ${orderId}`);
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job): void {
    this.logger.log(`Job ${job.id} completed: ${job.name}`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job | undefined, error: Error): void {
    this.logger.error(
      `Job ${job?.id ?? 'unknown'} failed: ${error.message}`,
    );
  }
}
