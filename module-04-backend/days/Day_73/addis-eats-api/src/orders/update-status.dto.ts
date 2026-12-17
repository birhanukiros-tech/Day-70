import { IsIn } from "class-validator";
import type { OrderStatus } from "./order.types.js";

export class UpdateStatusDto {
    @IsIn([
        "pending",
        "preparing",
        "ready",
        "on_the_way",
        "delivered",
        "cancelled",
    ])
    status!: OrderStatus;
}