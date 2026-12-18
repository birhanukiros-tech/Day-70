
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
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Response } from 'express';

import { RestaurantsService } from './restaurants.service.js';
import { CreateRestaurantDto } from './create-restaurant.dto.js';
import { FindRestaurantsQuery } from './find-restaurants-query.dto.js';
import { Public } from '../common/decorators/public.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';

@ApiTags('Restaurants')
@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get restaurants with filtering and pagination' })
  @ApiQuery({
    name: 'area',
    required: false,
    example: 'Bole,Kazanchis',
    description: 'Filter by restaurant area',
  })
  @ApiQuery({
    name: 'sort',
    required: false,
    example: 'name,-id',
    description: 'Sort by fields; use - for descending order',
  })
  @ApiQuery({
    name: 'fields',
    required: false,
    example: 'id,name,area',
    description: 'Select response fields',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    example: 10,
    description: 'Maximum number of results (1–100)',
  })
  @ApiQuery({
    name: 'offset',
    required: false,
    example: 0,
    description: 'Number of results to skip',
  })
  @ApiOkResponse({
    description: 'Restaurants retrieved successfully',
    schema: {
      example: {
        items: [
          {
            id: 1,
            name: 'Addis Eats Bole',
            area: 'Bole',
            isOpen: true,
          },
        ],
        total: 1,
        limit: 10,
        offset: 0,
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Invalid query parameters' })
  findAll(@Query() query: FindRestaurantsQuery) {
    return this.restaurantsService.findAll(query);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get a restaurant by ID' })
  @ApiOkResponse({
    description: 'Restaurant retrieved successfully',
    schema: {
      example: {
        id: 1,
        name: 'Addis Eats Bole',
        area: 'Bole',
        isOpen: true,
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Invalid restaurant ID' })
  @ApiNotFoundResponse({ description: 'Restaurant not found' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.restaurantsService.findOne(id);
  }

  @Post()
  @Roles('staff')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a restaurant (staff only)' })
  @ApiBody({
    type: CreateRestaurantDto,
    examples: {
      restaurant: {
        summary: 'Example restaurant',
        value: {
          name: 'Addis Eats Bole',
          area: 'Bole',
          isOpen: true,
        },
      },
    },
  })
  @ApiCreatedResponse({
    description: 'Restaurant created successfully',
    schema: {
      example: {
        id: 1,
        name: 'Addis Eats Bole',
        area: 'Bole',
        isOpen: true,
      },
    },
  })
  @ApiBadRequestResponse({ description: 'Invalid restaurant data' })
  @ApiUnauthorizedResponse({ description: 'Authentication required' })
  @ApiResponse({ status: 403, description: 'Staff role required' })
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
