
import { describe, it, expect, vi } from 'vitest';
import { NotificationsService } from './notifications.service.js';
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
    const notificationsQueue = {
      add: vi.fn().mockResolvedValue({ id: 'order-confirmation-100' }),
    };

    const service = new NotificationsService(
      notificationsQueue as never,
    );

    return { service, notificationsQueue };
  }

  it('should queue an order confirmation', async () => {
    const { service, notificationsQueue } = createService();

    await service.orderPlaced(order);

    expect(notificationsQueue.add).toHaveBeenCalledWith(
      'order-confirmation',
      { order },
      expect.objectContaining({
        jobId: 'order-confirmation-100',
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      }),
    );
  });

  it('should use the same job ID when the same order is queued twice', async () => {
    const { service, notificationsQueue } = createService();

    await service.orderPlaced(order);
    await service.orderPlaced(order);

    expect(notificationsQueue.add).toHaveBeenCalledTimes(2);

    const firstCall = notificationsQueue.add.mock.calls[0];
    const secondCall = notificationsQueue.add.mock.calls[1];

    expect(firstCall[2].jobId).toBe(secondCall[2].jobId);
  });

  it('should not throw if queueing the email fails', async () => {
    const { service, notificationsQueue } = createService();

    notificationsQueue.add.mockRejectedValue(
      new Error('Redis unavailable'),
    );

    await expect(service.orderPlaced(order)).resolves.toBeUndefined();
  });
});
