import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Post,
} from "@nestjs/common";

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
    create(@Body() dto: CreateOrderDto) {
        return this.orderService.create(dto);
    }
}