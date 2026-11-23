import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    Param,
    ParseIntPipe,
    Post,
    Query,
    Res,
} from "@nestjs/common";

import type { Response } from "express";

import { OrderService } from "./order.service.js";
import { CreateOrderDto } from "./create-order.dto.js";
import { FindOrdersQuery } from "./find-orders-query.dto.js";

@Controller("orders")
export class OrdersController {
    constructor(
        private readonly orderService: OrderService,
    ) {}

    @Get()
    findAll(@Query() query: FindOrdersQuery) {
        return this.orderService.findAll(query);
    }

    @Get(":id")
    findOne(@Param("id", ParseIntPipe) id: number) {
        return this.orderService.find(id);
    }

    @Post()
    async create(
        @Body() dto: CreateOrderDto,
        @Res({ passthrough: true }) response: Response,
    ) {
        const createdOrder = await this.orderService.create(dto);

        response.setHeader(
            "Location",
            `/api/v1/orders/${createdOrder.id}`,
        );

        return createdOrder;
    }

    @Delete(":id")
    @HttpCode(204)
    remove(@Param("id", ParseIntPipe) id: number): void {
        this.orderService.remove(id);
    }
}