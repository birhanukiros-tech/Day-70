import { describe, it, expect, vi } from 'vitest';

import { NotificationsService } from './notifications.service.js';
import type { MailerService } from './mailer.service.js';

import type { UsersService } from '../users/users.service.js';
import type { RestaurantsService } from '../restaurants/restaurants.service.js';
import type { Order } from '../orders/order.types.js';

describe('NotificationsService', () => {
  const order: Order = {
    id: '100',
    restaurantId: 1,
    customerId: 1,
    customerName: 'Test Customer',
    area: 'Bole',
    status: 'pending',
    dishes: [
      {
        name: 'Special Tibs',
        priceSantim: 25000,
      },
    ],
    totalPriceSantim: 25000,
  };

  function createService() {
    const mailer: MailerService = {
      send: vi.fn().mockResolvedValue(undefined),
    };

    const usersService = {
      findById: vi.fn().mockReturnValue({
        id: 1,
        email: 'customer@addiseats.com',
      }),
    };

    const restaurantsService = {
      findOne: vi.fn().mockReturnValue({
        id: 1,
        name: 'Addis Eats',
        area: 'Bole',
        isOpen: true,
      }),
    };

    const service = new NotificationsService(
      mailer,
      usersService as unknown as UsersService,
      restaurantsService as unknown as RestaurantsService,
    );

    return {
      service,
      mailer,
      usersService,
      restaurantsService,
    };
  }

  it('should send an order confirmation to the order owner', async () => {
    const {
      service,
      mailer,
      usersService,
    } = createService();

    await service.orderPlaced(order);

    expect(usersService.findById).toHaveBeenCalledWith(1);
    expect(mailer.send).toHaveBeenCalledTimes(1);

    expect(mailer.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'customer@addiseats.com',
        subject: expect.stringContaining('Addis Eats'),
      }),
    );
  });

  it('should send only once when orderPlaced is called twice', async () => {
    const { service, mailer } = createService();

    await service.orderPlaced(order);
    await service.orderPlaced(order);

    expect(mailer.send).toHaveBeenCalledTimes(1);
  });

  it('should not throw if sending the email fails', async () => {
    const { service, mailer } = createService();

    vi.mocked(mailer.send).mockRejectedValue(
      new Error('Mail storage failed'),
    );

    await expect(service.orderPlaced(order)).resolves.toBeUndefined();
  });
});