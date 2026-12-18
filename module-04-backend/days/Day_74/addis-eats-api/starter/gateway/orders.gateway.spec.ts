
import { describe, it, expect, vi } from 'vitest';
import type { Server } from 'socket.io';
import type { PinoLogger } from 'nestjs-pino';

import { OrdersGateway } from './orders.gateway.js';
import { DISH_UPDATED_EVENT } from '../events.js';

describe('OrdersGateway dish updates', () => {
  it('broadcasts dish updates only to the matching restaurant room', () => {
    const emit = vi.fn();
    const to = vi.fn().mockReturnValue({ emit });
    const logger = { setContext: vi.fn() };

    const gateway = new OrdersGateway(
      {} as never,
      {} as never,
      {} as never,
      logger as unknown as PinoLogger,
    );

    gateway.server = { to } as unknown as Server;

    gateway.handleDishUpdated({
      dishId: 10,
      restaurantId: 1,
      name: 'Doro Wat',
      priceSantim: 25000,
      at: new Date().toISOString(),
    });

    expect(to).toHaveBeenCalledTimes(1);
    expect(to).toHaveBeenCalledWith('restaurant:1');
    expect(emit).toHaveBeenCalledWith(
      DISH_UPDATED_EVENT,
      expect.objectContaining({
        dishId: 10,
        restaurantId: 1,
        name: 'Doro Wat',
      }),
    );
  });
});
