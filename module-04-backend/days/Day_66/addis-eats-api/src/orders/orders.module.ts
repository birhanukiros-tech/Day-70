import { Module, forwardRef } from '@nestjs/common';

import { OrdersController } from './orders.controller.js';
import { OrderService } from './order.service.js';
import { InMemoryOrderRepository } from './order.repository.js';
import { seedOrders } from './seed-orders.js';

import { OrderPolicy } from '../common/policies/order.policy.js';
import { OrderPolicyGuard } from '../common/guards/order-policy.guard.js';

import { EmailModule } from '../email/email.module.js';

@Module({
  controllers: [OrdersController],
  imports: [
    forwardRef(() => EmailModule),
  ],
  providers: [
    OrderService,
    OrderPolicy,
    OrderPolicyGuard,
    {
      provide: 'ORDER_REPOSITORY',
      useFactory: () => new InMemoryOrderRepository(seedOrders),
    },
  ],
  exports: [OrderService],
})
export class OrdersModule {}