import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
    UseFilters,
} from '@nestjs/common';

import { RestaurantsService } from './restaurants.service.js';
import { CreateRestaurantDto } from './create-restaurant.dto.js';
import type { Area } from '../orders/order.types.js';
import { DomainErrorFilter } from './restaurant.errors.js';


@UseFilters(DomainErrorFilter)

@Controller('restaurants')
export class RestaurantsController {
    constructor(private readonly restaurantsService: RestaurantsService) {}

    @Get()
    findAll(@Query('area') area?: Area) {
        return this.restaurantsService.findAll(area);
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.restaurantsService.findOne(id);
    }

    @Post()
    create(@Body() dto: CreateRestaurantDto) {
        const restaurant = {
            id: Date.now(),
            ...dto,
        };

        return this.restaurantsService.create(restaurant);
    }
}