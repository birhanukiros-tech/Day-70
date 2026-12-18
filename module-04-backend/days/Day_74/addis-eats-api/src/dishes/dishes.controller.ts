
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
  Patch,
  UseGuards,
  ForbiddenException,
  Req,
} from '@nestjs/common';

import {
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import type { Response, Request } from 'express';

import { DishesService } from './dishes.service.js';
import { CreateDishDto } from './create-dish.dto.js';
import { UpdateDishDto } from './update-dish.dto.js';
import { FindDishesQuery } from './find-dishes-query.dto.js';
import type { Dish } from './dish.types.js';

import { Public } from '../common/decorators/public.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { DishPolicyGuard } from '../common/guards/dish-policy.guard.js';
import { CheckDishPolicy } from '../common/decorators/check-dish-policy.decorator.js';

import {
  RestaurantPolicy,
  type RestaurantUser,
} from '../common/policies/restaurant.policy.js';

interface AuthenticatedRequest extends Request {
  user: RestaurantUser;
}

@ApiTags('Dishes')
@Controller('dishes')
export class DishesController {
  constructor(
    private readonly dishesService: DishesService,
    private readonly restaurantPolicy: RestaurantPolicy,
  ) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List dishes with filtering and pagination' })
  @ApiResponse({ status: 200, description: 'Dishes retrieved successfully.' })
  findAll(@Query() query: FindDishesQuery) {
    return this.dishesService.findAll(query);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get a dish by ID' })
  @ApiResponse({ status: 200, description: 'Dish retrieved successfully.' })
  @ApiResponse({ status: 404, description: 'Dish not found.' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    const dish = this.dishesService.findOne(id);

    if (!dish) {
      throw new NotFoundException(`Dish with ID ${id} was not found.`);
    }

    return dish;
  }

  @Post()
  @Roles('restaurant', 'staff')
  @ApiOperation({ summary: 'Create a new dish' })
  @ApiResponse({ status: 201, description: 'Dish created successfully.' })
  create(
    @Body() dto: CreateDishDto,
    @Res({ passthrough: true }) response: Response,
    @Req() request: AuthenticatedRequest,
  ) {
    if (
      !this.restaurantPolicy.canManage(request.user, {
        id: dto.restaurantId,
      })
    ) {
      throw new ForbiddenException(
        'You cannot create dishes for this restaurant.',
      );
    }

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

  @Patch(':id')
  @UseGuards(DishPolicyGuard)
  @CheckDishPolicy()
  @ApiOperation({ summary: 'Update a dish' })
  @ApiResponse({ status: 200, description: 'Dish updated successfully.' })
  @ApiResponse({ status: 404, description: 'Dish not found or unauthorized.' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateDishDto,
  ) {
    return this.dishesService.update(id, dto);
  }
}

@ApiTags('Restaurant Dishes')
@Public()
@Controller('restaurants')
export class RestaurantDishesController {
  constructor(private readonly dishesService: DishesService) {}

  @Get(':id/dishes')
  @ApiOperation({ summary: 'List dishes belonging to a restaurant' })
  @ApiResponse({
    status: 200,
    description: 'Restaurant dishes retrieved successfully.',
  })
  @ApiResponse({ status: 404, description: 'Restaurant not found.' })
  findByRestaurant(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: FindDishesQuery,
  ) {
    return this.dishesService.findByRestaurant(id, query);
  }
}
