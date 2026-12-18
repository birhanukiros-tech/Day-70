import { Test, TestingModule } from '@nestjs/testing';
import { OrdersController } from './orders.controller.js';
import { OrderService } from './order.service.js';
import { NotificationsService } from '../email/notifications.service.js';
import { OrderPolicy } from '../common/policies/order.policy.js';

describe('OrdersController', () => {
  let controller: OrdersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [
        {
          provide: OrderService,
          useValue: {
            findAllForUser: vi.fn(),
            find: vi.fn(),
            create: vi.fn(),
            updateStatus: vi.fn(),
            remove: vi.fn(),
          },
        },
        {
          provide: NotificationsService,
          useValue: {
            orderPlaced: vi.fn().mockResolvedValue(undefined),
          },
        },
        OrderPolicy,
      ],
    }).compile();

    controller = module.get<OrdersController>(OrdersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});