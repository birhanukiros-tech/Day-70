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

import type { Response } from 'express';

import { DishesService } from './dishes.service.js';
import { CreateDishDto } from './create-dish.dto.js';
import { FindDishesQuery } from './find-dishes-query.dto.js';
import type { Dish } from './dish.types.js';

@Controller('dishes')
export class DishesController {
    constructor(private readonly dishesService: DishesService) {}

    @Get()
    findAll(@Query() query: FindDishesQuery) {
        return this.dishesService.findAll(query);
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        const dish = this.dishesService.findOne(id);

        if (!dish) {
            throw new NotFoundException(`Dish with ID ${id} was not found.`);
        }

        return dish;
    }

    @Post()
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

@Controller('restaurants')
export class RestaurantDishesController {
    constructor(private readonly dishesService: DishesService) {}

    @Get(':id/dishes')
    findByRestaurant(
        @Param('id', ParseIntPipe) id: number,
        @Query() query: FindDishesQuery,
    ) {
        return this.dishesService.findByRestaurant(id, query);
    }
}