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

@ApiTags('Restaurants')
@Public()
@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get()
  @ApiOperation({ summary: 'List restaurants with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'Restaurants retrieved successfully.' })
  findAll(@Query() query: FindRestaurantsQuery) {
    return this.restaurantsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a restaurant by ID' })
  @ApiResponse({ status: 200, description: 'Restaurant retrieved successfully.' })
  @ApiResponse({ status: 404, description: 'Restaurant not found.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.restaurantsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new restaurant' })
  @ApiResponse({ status: 201, description: 'Restaurant created successfully.' })
  async create(
    @Body() dto: CreateRestaurantDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const restaurant = { id: Date.now(), ...dto };
    const created = await this.restaurantsService.create(restaurant);
    response.setHeader('Location', `/api/v1/restaurants/${created.id}`);
    return created;
  }
}
