
import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
    Res,
    UseFilters,
} from '@nestjs/common';

import type { Response } from 'express';

import { RestaurantsService } from './restaurants.service.js';
import { CreateRestaurantDto } from './create-restaurant.dto.js';
import { FindRestaurantsQuery } from './find-restaurants-query.dto.js';
import { DomainErrorFilter } from './restaurant.errors.js';
import { OrderService } from '../orders/order.service.js';
import { FindOrdersQuery } from '../orders/find-orders-query.dto.js';

@UseFilters(DomainErrorFilter)
@Controller('restaurants')
export class RestaurantsController {
    constructor(
        private readonly restaurantsService: RestaurantsService,
        private readonly orderService: OrderService,
    ) {}

    @Get()
    findAll(@Query() query: FindRestaurantsQuery) {
        return this.restaurantsService.findAll(query);
    }

    @Get(':id/orders')
    findOrders(
        @Param('id', ParseIntPipe) id: number,
        @Query() query: FindOrdersQuery,
    ) {
        this.restaurantsService.findOne(id);
        return this.orderService.findByRestaurant(id, query);
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.restaurantsService.findOne(id);
    }

    @Post()
    async create(
        @Body() dto: CreateRestaurantDto,
        @Res({ passthrough: true }) response: Response,
    ) {
        const restaurant = {
            id: Date.now(),
            ...dto,
        };

        const createdRestaurant =
            await this.restaurantsService.create(restaurant);

        response.setHeader(
            'Location',
            `/api/v1/restaurants/${createdRestaurant.id}`,
        );

        return createdRestaurant;
    }
}
