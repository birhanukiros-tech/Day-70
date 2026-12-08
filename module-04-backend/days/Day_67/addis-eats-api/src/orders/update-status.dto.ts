import { IsIn } from "class-validator";
import type { OrderStatus } from "./order.types.js";

export class UpdateStatusDto {
    @IsIn(["pending", "preparing", "ready", "delivered", "cancelled"])
    status!: OrderStatus;
}
