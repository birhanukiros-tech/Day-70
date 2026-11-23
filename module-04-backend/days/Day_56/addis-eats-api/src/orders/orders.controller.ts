import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Query,
} from "@nestjs/common";

import { OrderService } from "./order.service.js";
import { CreateOrderDto } from "./create-order.dto.js";
import { FindOrdersQuery } from "./find-orders-query.dto.js";
import { UpdateStatusDto } from "./update-status.dto.js";

@Controller("orders")
export class OrdersController {
    constructor(
        private readonly orderService: OrderService,
    ) {}

    @Get()
    findAll(@Query() query: FindOrdersQuery) {
        return this.orderService.findAll(query);
    }

    // Static route must come before :id
    @Get("pending")
    findPending(@Query() query: FindOrdersQuery) {
        return this.orderService.findAll({
            ...query,
            status: "pending",
        });
    }

    @Get(":id")
    findOne(@Param("id", ParseIntPipe) id: number) {
        return this.orderService.find(id);
    }

    @Post()
    create(@Body() dto: CreateOrderDto) {
        return this.orderService.create(dto);
    }

    @Patch(":id/status")
    updateStatus(
        @Param("id", ParseIntPipe) id: number,
        @Body() dto: UpdateStatusDto,
    ) {
        return this.orderService.updateStatus(id, dto.status);
    }

    @Delete(":id")
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param("id", ParseIntPipe) id: number): void {
        this.orderService.remove(id);
    }
}