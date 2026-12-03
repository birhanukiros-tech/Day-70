import { Inject, Injectable, Logger } from '@nestjs/common';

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

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  private readonly notifiedOrders = new Set<string>();

  constructor(
    @Inject(MAILER_SERVICE)
    private readonly mailer: MailerService,
    private readonly usersService: UsersService,
    private readonly restaurantsService: RestaurantsService,
  ) {}

  async orderPlaced(order: Order): Promise<void> {
    const orderId = String(order.id);

    // Prevent duplicate confirmation emails.
    if (this.notifiedOrders.has(orderId)) {
      this.logger.warn(
        `Notification already processed for order ${orderId}`,
      );
      return;
    }

    this.notifiedOrders.add(orderId);

    try {
      const customer = this.usersService.findById(order.customerId);

      if (!customer) {
        this.logger.warn(
          `Customer ${order.customerId} not found for order ${orderId}`,
        );
        return;
      }

      const restaurant = this.restaurantsService.findOne(
        order.restaurantId,
      );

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

      this.logger.log(
        `Order confirmation notification processed for order ${orderId}`,
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : String(error);

      // Notification errors must never prevent order creation.
      this.logger.error(
        `Could not send confirmation for order ${orderId}: ${message}`,
      );
    }
  }
}