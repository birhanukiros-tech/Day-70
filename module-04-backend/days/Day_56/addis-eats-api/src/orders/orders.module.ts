
import { Module } from "@nestjs/common";
import { OrdersController } from "./orders.controller.js";
import { OrderService } from "./order.service.js";
import { InMemoryOrderRepository } from "./order.repository.js";
import { seedOrders } from "./seed-orders.js";

@Module({
    controllers: [OrdersController],
    providers: [
        OrderService,
        {
            provide: "ORDER_REPOSITORY",
            useFactory: () => new InMemoryOrderRepository(seedOrders),
        },
    ],
    exports: [OrderService],
})
export class OrdersModule {}
