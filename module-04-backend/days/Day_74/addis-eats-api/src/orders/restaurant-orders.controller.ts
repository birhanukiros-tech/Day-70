
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Req,
  ForbiddenException,
} from '@nestjs/common';
import type { Request } from 'express';
import { ApiOperation, ApiResponse, ApiTags, ApiBearerAuth } from '@nestjs/swagger';

import { OrderService } from './order.service.js';
import { FindOrdersQuery } from './find-orders-query.dto.js';
import { RestaurantsService } from '../restaurants/restaurants.service.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { ParseAreaPipe } from '../common/pipes/parse-area.pipe.js';
import type { Area } from './order.types.js';
import type { Role } from '../users/users.service.js';

interface AuthenticatedRequest extends Request {
  user: {
    id: number;
    roles: Role[];
    restaurantId?: number;
  };
}

@ApiTags('Restaurant Orders')
@ApiBearerAuth()
@Controller('restaurants')
export class RestaurantOrdersController {
  constructor(
    private readonly orderService: OrderService,
    private readonly restaurantsService: RestaurantsService,
  ) {}

  @Get(':id/orders')
  @Roles('restaurant', 'staff')
  @ApiOperation({ summary: 'List orders belonging to an authorized restaurant' })
  @ApiResponse({ status: 200, description: 'Restaurant orders retrieved successfully.' })
  @ApiResponse({ status: 403, description: 'Restaurant ownership or staff role required.' })
  @ApiResponse({ status: 404, description: 'Restaurant not found.' })
  findOrders(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
    @Query() query: FindOrdersQuery,
    @Query('area', ParseAreaPipe) area?: Area[],
  ) {
    this.restaurantsService.findOne(id);

    const user = request.user;

    if (
      !user.roles.includes('staff') &&
      user.restaurantId !== id
    ) {
      throw new ForbiddenException(
        'You can only access orders belonging to your restaurant.',
      );
    }

    return this.orderService.findByRestaurant(id, { ...query, area });
  }
}
