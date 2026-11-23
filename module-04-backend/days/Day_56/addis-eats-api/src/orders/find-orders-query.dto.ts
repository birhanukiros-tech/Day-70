import { Type } from "class-transformer";
import {
    IsIn,
    IsInt,
    IsOptional,
    Max,
    Min,
} from "class-validator";

import { AREAS } from "./order.types.js";
import type { Area, OrderStatus } from "./order.types.js";

export class FindOrdersQuery {
    @IsOptional()
    @IsIn(["pending", "preparing", "ready", "delivered", "cancelled"])
    status?: OrderStatus;

    @IsOptional()
    @IsIn(AREAS)
    area?: Area;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit: number = 10;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    offset: number = 0;

    @IsOptional()
    @IsIn(["asc", "desc"])
    sort: "asc" | "desc" = "desc";
}