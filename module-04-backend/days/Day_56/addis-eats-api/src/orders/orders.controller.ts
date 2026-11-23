import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Query,
} from "@nestjs/common";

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

    @Get("pending")
    findPending() {
        const query = new FindOrdersQuery();
        query.status = "pending";

        return this.orderService.findAll(query);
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