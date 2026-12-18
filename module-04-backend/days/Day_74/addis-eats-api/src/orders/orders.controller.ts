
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
  ApiQuery,
  ApiBody,
  ApiParam,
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
  ) {}

  @Get()
  @ApiOperation({ summary: 'List orders with filtering and pagination' })
  @ApiQuery({
    name: 'status',
    required: false,
    isArray: true,
    enum: ['pending', 'preparing', 'ready', 'on_the_way', 'delivered', 'cancelled'],
    description: 'Filter orders by status.',
    example: 'pending,preparing',
  })
  @ApiQuery({
    name: 'area',
    required: false,
    isArray: true,
    enum: ['Bole', 'Kazanchis', 'Piyassa', 'Saris'],
    description: 'Filter orders by delivery area.',
    example: 'Bole,Kazanchis',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    example: 10,
    description: 'Maximum number of orders to return.',
  })
  @ApiQuery({
    name: 'offset',
    required: false,
    type: Number,
    example: 0,
    description: 'Number of orders to skip.',
  })
  @ApiQuery({
    name: 'sort',
    required: false,
    isArray: true,
    type: String,
    example: 'createdAt,-id',
    description: 'Sort fields. Prefix a field with - for descending order.',
  })
  @ApiResponse({ status: 200, description: 'Orders retrieved successfully.' })
  @ApiResponse({ status: 401, description: 'Authentication required.' })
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
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Order retrieved successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid order ID.' })
  @ApiResponse({
    status: 404,
    description: 'Order not found or access not permitted.',
  })
  findOne(@Req() request: AuthenticatedRequest): Order {
    return request.order!;
  }

  @Post()
  @Roles('customer')
  @ApiOperation({ summary: 'Create a customer order' })
  @ApiBody({
    type: CreateOrderDto,
    description: 'Customer order details.',
    examples: {
      customerOrder: {
        summary: 'Example customer order',
        value: {
          customerName: 'Abebe Kebede',
          area: 'Bole',
          restaurantId: 1,
          dishIds: [1],
          teleBirrPhone: '0912345678',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Order created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid order data.' })
  @ApiResponse({ status: 401, description: 'Authentication required.' })
  @ApiResponse({ status: 403, description: 'Customer role required.' })
  async create(
    @Body() dto: CreateOrderDto,
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    const createdOrder = await this.orderService.create(
      dto,
      request.user.id,
    );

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
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 200, description: 'Order cancelled successfully.' })
  @ApiResponse({ status: 400, description: 'Order cannot be cancelled.' })
  @ApiResponse({
    status: 404,
    description: 'Order not found or access not permitted.',
  })
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.updateStatus(id, 'cancelled');
  }

  @Patch(':id/status')
  @UseGuards(OrderPolicyGuard)
  @CheckPolicy('updateStatus')
  @ApiOperation({ summary: 'Update an assigned delivery order status' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['pending', 'preparing', 'ready', 'on_the_way', 'delivered', 'cancelled'],
          example: 'on_the_way',
        },
      },
      required: ['status'],
    },
  })
  @ApiResponse({ status: 200, description: 'Order status updated.' })
  @ApiResponse({ status: 400, description: 'Invalid status or transition.' })
  @ApiResponse({
    status: 404,
    description: 'Order not found or access not permitted.',
  })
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
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({ status: 204, description: 'Order deleted successfully.' })
  @ApiResponse({ status: 401, description: 'Authentication required.' })
  @ApiResponse({ status: 403, description: 'Staff role required.' })
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.orderService.remove(id);
  }
}
