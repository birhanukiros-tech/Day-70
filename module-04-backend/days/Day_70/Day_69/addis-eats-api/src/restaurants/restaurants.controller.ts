
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import type { Response } from 'express';

import { RestaurantsService } from './restaurants.service.js';
import { CreateRestaurantDto } from './create-restaurant.dto.js';
import { FindRestaurantsQuery } from './find-restaurants-query.dto.js';
import { Public } from '../common/decorators/public.decorator.js';
import { OrderService } from '../orders/order.service.js';
import { FindOrdersQuery } from '../orders/find-orders-query.dto.js';
import type { Area } from '../orders/order.types.js';

import { ParseAreaPipe } from '../common/pipes/parse-area.pipe.js';

@ApiTags('Restaurants')
@Public()
@Controller('restaurants')
export class RestaurantsController {
  constructor(
    private readonly restaurantsService: RestaurantsService,
    private readonly orderService: OrderService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List restaurants with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'Restaurants retrieved successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid query parameters.' })
  @ApiResponse({ status: 401, description: 'Missing or access token.' })
  findAll(@Query() query: FindRestaurantsQuery) {
    return this.restaurantsService.findAll(query);
  }

  @Get(':id/orders')
  @ApiOperation({ summary: 'List orders belonging to a restaurant' })
  @ApiResponse({ status: 200, description: 'Restaurant orders retrieved successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid restaurant ID or query parameters.' })
  @ApiResponse({ status: 401, description: 'Missing or invalid API key.' })
  @ApiResponse({ status: 404, description: 'Restaurant not found.' })
  findOrders(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: FindOrdersQuery,
    @Query('area', ParseAreaPipe) area?: Area[],
  ) {
    this.restaurantsService.findOne(id);
    return this.orderService.findByRestaurant(id, { ...query, area });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a restaurant by ID' })
  @ApiResponse({ status: 200, description: 'Restaurant retrieved successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid restaurant ID.' })
  @ApiResponse({ status: 401, description: 'Missing or invalid API key.' })
  @ApiResponse({ status: 404, description: 'Restaurant not found.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.restaurantsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new restaurant' })
  @ApiResponse({ status: 201, description: 'Restaurant created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid restaurant data.' })
  @ApiResponse({ status: 401, description: 'Missing or invalid API key.' })
  async create(
    @Body() dto: CreateRestaurantDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const restaurant = { id: Date.now(), ...dto };
    const createdRestaurant = await this.restaurantsService.create(restaurant);
    response.setHeader('Location', `/api/v1/restaurants/${createdRestaurant.id}`);
    return createdRestaurant;
  }
}
