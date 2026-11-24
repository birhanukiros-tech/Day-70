
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  NotFoundException,
  BadRequestException,
  Res,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';

import type { Response } from 'express';

import { DishesService } from './dishes.service.js';
import { CreateDishDto } from './create-dish.dto.js';
import { FindDishesQuery } from './find-dishes-query.dto.js';
import type { Dish } from './dish.types.js';
import { Public } from '../common/decorators/public.decorator.js';

@ApiTags('Dishes')
@ApiSecurity('api-key')
@Public()
@Controller('dishes')
export class DishesController {
  constructor(private readonly dishesService: DishesService) {}

  @Get()
  @ApiOperation({ summary: 'List dishes with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'Dishes retrieved successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid query parameters.' })
  @ApiResponse({ status: 401, description: 'Missing or invalid API key.' })
  findAll(@Query() query: FindDishesQuery) {
    return this.dishesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a dish by ID' })
  @ApiResponse({ status: 200, description: 'Dish retrieved successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid dish ID.' })
  @ApiResponse({ status: 401, description: 'Missing or invalid API key.' })
  @ApiResponse({ status: 404, description: 'Dish not found.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    const dish = this.dishesService.findOne(id);

    if (!dish) {
      throw new NotFoundException(`Dish with ID ${id} was not found.`);
    }

    return dish;
  }

  @Post()
  @ApiOperation({ summary: 'Create a new dish' })
  @ApiResponse({ status: 201, description: 'Dish created successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid dish data or restaurant reference.' })
  @ApiResponse({ status: 401, description: 'Missing or invalid API key.' })
  create(
    @Body() dto: CreateDishDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const dish: Dish = {
      id: Date.now(),
      ...dto,
    };

    try {
      const createdDish = this.dishesService.create(dish);

      response.setHeader(
        'Location',
        `/api/v1/dishes/${createdDish.id}`,
      );

      return createdDish;
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes('Restaurant')
      ) {
        throw new BadRequestException(error.message);
      }

      throw error;
    }
  }
}

@ApiTags('Restaurant Dishes')
@ApiSecurity('api-key')
@Public()
@Controller('restaurants')
export class RestaurantDishesController {
  constructor(private readonly dishesService: DishesService) {}

  @Get(':id/dishes')
  @ApiOperation({ summary: 'List dishes belonging to a restaurant' })
  @ApiResponse({ status: 200, description: 'Restaurant dishes retrieved successfully.' })
  @ApiResponse({ status: 400, description: 'Invalid restaurant ID or query parameters.' })
  @ApiResponse({ status: 401, description: 'Missing or invalid API key.' })
  @ApiResponse({ status: 404, description: 'Restaurant not found.' })
  findByRestaurant(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: FindDishesQuery,
  ) {
    return this.dishesService.findByRestaurant(id, query);
  }
}
