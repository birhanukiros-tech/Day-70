import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

import { OrderService } from './order.service.js';
import { FindOrdersQuery } from './find-orders-query.dto.js';
import { RestaurantsService } from '../restaurants/restaurants.service.js';
import { Public } from '../common/decorators/public.decorator.js';
import { ParseAreaPipe } from '../common/pipes/parse-area.pipe.js';
import type { Area } from './order.types.js';

@ApiTags('Restaurant Orders')
@Public()
@Controller('restaurants')
export class RestaurantOrdersController {
  constructor(
    private readonly orderService: OrderService,
    private readonly restaurantsService: RestaurantsService,
  ) {}

  @Get(':id/orders')
  @ApiOperation({ summary: 'List orders belonging to a restaurant' })
  @ApiResponse({ status: 200, description: 'Restaurant orders retrieved successfully.' })
  @ApiResponse({ status: 404, description: 'Restaurant not found.' })
  findOrders(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: FindOrdersQuery,
    @Query('area', ParseAreaPipe) area?: Area[],
  ) {
    this.restaurantsService.findOne(id);
    return this.orderService.findByRestaurant(id, { ...query, area });
  }
}
