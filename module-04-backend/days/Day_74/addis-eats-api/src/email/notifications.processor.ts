
import { Logger, Inject } from '@nestjs/common';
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

import {
  orderConfirmationHtml,
  orderConfirmationText,
} from './templates/order-confirmation.template.js';

import { formatEtb } from './format-etb.js';

type NotificationJob =
  | { order: Order; requestId?: string }
  | {
      order: Order;
      status: Order['status'];
      at: string;
      requestId?: string;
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
    if (job.name === 'order-confirmation') {
      await this.processOrderConfirmation(job);
      return;
    }

    if (job.name === 'order-status-changed') {
      await this.processOrderStatusChanged(job);
      return;
    }

    throw new Error(`Unknown notification job: ${job.name}`);
  }

  private async processOrderConfirmation(
    job: Job<NotificationJob>,
  ): Promise<void> {
    const { order } = job.data;
    const orderId = String(order.id);
    const requestId = job.data.requestId ?? 'unknown';

    this.logger.log(
      `Processing order confirmation orderId=${orderId} requestId=${requestId}`,
    );

    const progress = job.progress;

    if (
      typeof progress === 'object' &&
      progress !== null &&
      'notificationSent' in progress &&
      progress.notificationSent === true
    ) {
      this.logger.warn(
        `Duplicate notification skipped orderId=${orderId} requestId=${requestId}`,
      );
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

    this.logger.log(
      `Order confirmation sent orderId=${orderId} requestId=${requestId}`,
    );
  }

  private async processOrderStatusChanged(
    job: Job<NotificationJob>,
  ): Promise<void> {
    const data = job.data;

    if (!('status' in data) || !('at' in data)) {
      throw new Error('Invalid order status notification job data');
    }

    const { order, status, at } = data;
    const customer = this.usersService.findById(order.customerId);

    if (!customer) {
      throw new Error(`Customer ${order.customerId} not found`);
    }

    const restaurant = this.restaurantsService.findOne(order.restaurantId);

    await this.mailer.send({
      to: customer.email,
      subject: `Order #${order.id} status update`,
      html: `
        <h2>Order status update</h2>
        <p>Your order from ${restaurant.name} has been updated.</p>
        <p><strong>New status:</strong> ${status}</p>
        <p><strong>Updated at:</strong> ${at}</p>
      `,
      text: [
        `Your order from ${restaurant.name} has been updated.`,
        `Order: #${order.id}`,
        `New status: ${status}`,
        `Updated at: ${at}`,
      ].join('\n'),
    });

    await job.updateProgress({
      notificationSent: true,
      sentAt: new Date().toISOString(),
    });

    this.logger.log(
      `Status notification sent for order ${order.id}: ${status}`,
    );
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
