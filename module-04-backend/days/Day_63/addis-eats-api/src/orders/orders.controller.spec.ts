
import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Res,
} from "@nestjs/common";

import type { Response } from "express";

import { OrderService } from "./order.service.js";
import { CreateOrderDto } from "./create-order.dto.js";

@Controller("orders")
export class OrdersController {
    constructor(
        private readonly orderService: OrderService,
    ) {}

    @Get()
    findAll() {
        return this.orderService.findAll();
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
}
