import { OrderStatusListener } from '../email/order-status.listener.js';
import { Module } from '@nestjs/common';

import { OrdersController } from './orders.controller.js';
import { RestaurantOrdersController } from './restaurant-orders.controller.js';
import { OrderService } from './order.service.js';
import { InMemoryOrderRepository } from './order.repository.js';
import { seedOrders } from './seed-orders.js';

import { OrderPolicy } from '../common/policies/order.policy.js';
import { OrderPolicyGuard } from '../common/guards/order-policy.guard.js';

import { EmailModule } from '../email/email.module.js';
import { AuthModule } from '../auth/auth.module.js';
import { RestaurantsModule } from '../restaurants/restaurants.module.js';
import { DishesModule } from '../dishes/dishes.module.js';

import { OrdersGateway } from '../../starter/gateway/orders.gateway.js';
import { WsAuthService } from '../../starter/gateway/ws-auth.js';

@Module({
  controllers: [
    OrdersController,
    RestaurantOrdersController,
  ],
  imports: [
    EmailModule,
    AuthModule,
    RestaurantsModule,
    DishesModule,
  ],
  providers: [
    OrderService,
    OrderPolicy,
    OrderPolicyGuard,
    OrdersGateway,
    WsAuthService,
     OrderStatusListener,
    {
      provide: 'ORDER_REPOSITORY',
      useFactory: () => new InMemoryOrderRepository(seedOrders),
    },
  ],
  exports: [OrderService],
})
export class OrdersModule {}
