
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { UsePipes, ValidationPipe } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import type { Server, Socket } from 'socket.io';
import { PinoLogger } from 'nestjs-pino';

import { WsAuthService } from './ws-auth.js';
import { OrderService } from '../../src/orders/order.service.js';
import { OrderPolicy } from '../../src/common/policies/order.policy.js';
import type { AuthUser } from '../../src/common/policies/order.policy.js';
import {
  ORDER_STATUS_EVENT,
  type OrderStatusEvent,
} from '../events.js';

import {
  DISH_UPDATED_EVENT,
  type DishUpdatedEvent,
} from '../events.js';

@WebSocketGateway({
  namespace: '/orders',
  cors: {
    origin: process.env.WEB_ORIGIN,
    credentials: true,
  },
})
export class OrdersGateway
  implements
    OnGatewayInit,
    OnGatewayConnection,
    OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly wsAuth: WsAuthService,
    private readonly orderService: OrderService,
    private readonly orderPolicy: OrderPolicy,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(OrdersGateway.name);
  }

  afterInit(): void {
    this.logger.info('Orders WebSocket gateway initialized');
  }

  async handleConnection(client: Socket): Promise<void> {
    try {
      const user = await this.wsAuth.authenticate(client);

      client.data.user = user;

      await client.join(`user:${user.id}`);

      if (
        user.roles.includes('restaurant') &&
        user.restaurantId !== undefined
      ) {
        await client.join(`restaurant:${user.restaurantId}`);
      }

      this.logger.info(
        { socketId: client.id, userId: user.id },
        'WebSocket client connected',
      );
    } catch {
      this.logger.warn(
        { socketId: client.id },
        'WebSocket authentication failed',
      );
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket): void {
    this.logger.info(
      { socketId: client.id },
      'WebSocket client disconnected',
    );
  }

  @UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
  @SubscribeMessage('watchOrder')
  async watchOrder(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: { orderId: string },
  ): Promise<{ orderId: string; watching: boolean }> {
    const user = client.data.user as AuthUser | undefined;

    if (
      !user ||
      !body ||
      typeof body.orderId !== 'string' ||
      !/^\d+$/.test(body.orderId)
    ) {
      throw new WsException('Unauthorized');
    }

    const order = this.orderService.find(Number(body.orderId));

    if (!this.orderPolicy.can(user, 'read', order)) {
      throw new WsException('Unauthorized');
    }

    await client.join(`order:${order.id}`);

    return {
      orderId: order.id,
      watching: true,
    };
  }

  @OnEvent(ORDER_STATUS_EVENT)
  handleOrderStatus(event: OrderStatusEvent): void {
    
    this.server
      .to(`order:${event.orderId}`)
      .emit(ORDER_STATUS_EVENT, event);
  }
  @OnEvent(DISH_UPDATED_EVENT)
handleDishUpdated(event: DishUpdatedEvent): void {
  this.server
    .to(`restaurant:${event.restaurantId}`)
    .emit(DISH_UPDATED_EVENT, event);
}
}
