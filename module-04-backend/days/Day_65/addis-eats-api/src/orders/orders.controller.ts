import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';

import {
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';

import type { Request, Response } from 'express';
import type { Role } from '../users/users.service.js';

import { OrderService } from './order.service.js';
import { CreateOrderDto } from './create-order.dto.js';
import { FindOrdersQuery } from './find-orders-query.dto.js';
import type { Area, Order, OrderStatus } from './order.types.js';

import { Roles } from '../common/decorators/roles.decorator.js';
import { CheckPolicy } from '../common/decorators/check-policy.decorator.js';
import { OrderPolicyGuard } from '../common/guards/order-policy.guard.js';
import { ParseAreaPipe } from '../common/pipes/parse-area.pipe.js';

import { NotificationsService } from '../email/notifications.service.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    email: string;
    roles: Role[];
    restaurantId?: number;
  };
  order?: Order;
}

@ApiTags('Customer Orders')
@ApiBearerAuth()
@Controller('orders')
export class OrdersController {
  constructor(
    private readonly orderService: OrderService,
    private readonly notificationsService: NotificationsService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List orders with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'Orders retrieved successfully.' })
  findAll(
    @Req() request: AuthenticatedRequest,
    @Query() query: FindOrdersQuery,
    @Query('area', ParseAreaPipe) area?: Area[],
  ) {
    return this.orderService.findAllForUser(
      request.user,
      { ...query, area },
    );
  }

  @Get(':id')
  @UseGuards(OrderPolicyGuard)
  @CheckPolicy('read')
  @ApiOperation({ summary: 'Get an authorized order by ID' })
  @ApiResponse({ status: 200, description: 'Order retrieved successfully.' })
  @ApiResponse({ status: 404, description: 'Order not found.' })
  findOne(@Req() request: AuthenticatedRequest): Order {
    return request.order!;
  }

  @Post()
  @Roles('customer')
  @ApiOperation({ summary: 'Create a customer order' })
  @ApiResponse({ status: 201, description: 'Order created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid order data.' })
  async create(
    @Body() dto: CreateOrderDto,
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const createdOrder = await this.orderService.create(
      dto,
      request.user.id,
    );

    await this.notificationsService.orderPlaced(createdOrder);

    response.setHeader(
      'Location',
      `/api/v1/orders/${createdOrder.id}`,
    );

    return createdOrder;
  }

  @Patch(':id/cancel')
  @UseGuards(OrderPolicyGuard)
  @CheckPolicy('cancel')
  @ApiOperation({ summary: 'Cancel an authorized pending order' })
  @ApiResponse({ status: 200, description: 'Order cancelled successfully.' })
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.updateStatus(id, 'cancelled');
  }

  @Patch(':id/status')
  @UseGuards(OrderPolicyGuard)
  @CheckPolicy('updateStatus')
  @ApiOperation({ summary: 'Update an assigned delivery order status' })
  @ApiResponse({ status: 200, description: 'Order status updated.' })
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body('status') status: OrderStatus,
  ) {
    return this.orderService.updateStatus(id, status);
  }

  @Roles('staff')
  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete an order (staff only)' })
  @ApiResponse({ status: 204, description: 'Order deleted successfully.' })
  @ApiResponse({ status: 403, description: 'Staff role required.' })
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.orderService.remove(id);
  }
}