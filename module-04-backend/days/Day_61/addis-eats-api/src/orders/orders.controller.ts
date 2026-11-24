
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';

import type { Response } from 'express';

import { OrderService } from './order.service.js';
import { CreateOrderDto } from './create-order.dto.js';
import { FindOrdersQuery } from './find-orders-query.dto.js';
import type { Area } from './order.types.js';

import { Roles } from '../common/decorators/roles.decorator.js';
import { ParseAreaPipe } from '../common/pipes/parse-area.pipe.js';

@ApiTags('Customer Orders')
@ApiBearerAuth()
@Controller('orders')
export class OrdersController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @ApiOperation({ summary: 'List customer orders with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'Orders retrieved successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid query parameters or delivery area.' })
  @ApiResponse({ status: 401, description: 'Missing or invalid access token.' })
  findAll(
    @Query() query: FindOrdersQuery,
    @Query('area', ParseAreaPipe) area?: Area[],
  ) {
    return this.orderService.findAll({ ...query, area });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a customer order by ID' })
  @ApiResponse({ status: 200, description: 'Order retrieved successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid order ID.' })
  @ApiResponse({ status: 401, description: 'Missing or invalid API key.' })
  @ApiResponse({ status: 404, description: 'Order not found.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.find(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a customer order' })
  @ApiResponse({ status: 201, description: 'Order created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid order data.' })
  @ApiResponse({ status: 401, description: 'Missing or invalid API key.' })
  async create(
    @Body() dto: CreateOrderDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const createdOrder = await this.orderService.create(dto);
    response.setHeader('Location', `/api/v1/orders/${createdOrder.id}`);
    return createdOrder;
  }

  @Roles('staff')
  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a customer order (staff only)' })
  @ApiResponse({ status: 204, description: 'Order deleted successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid order ID.' })
  @ApiResponse({ status: 401, description: 'Missing or invalid API key.' })
  @ApiResponse({ status: 403, description: 'Staff role required.' })
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.orderService.remove(id);
  }
}
