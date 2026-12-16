import { Transform, Type } from 'class-transformer';
import {
    IsArray,
    IsIn,
    IsInt,
    IsOptional,
    IsString,
    Max,
    Min,
} from 'class-validator';

import type { Area, OrderStatus } from './order.types.js';

export class FindOrdersQuery {
    @IsOptional()
    @Transform(({ value }) =>
        Array.isArray(value)
            ? value
            : String(value).split(',').map((item) => item.trim().toLowerCase()),
    )
    @IsArray()
    @IsIn(
        [
            'pending',
            'preparing',
            'ready',
            'on_the_way',
            'delivered',
            'cancelled',
        ],
        { each: true },
    )
    status?: OrderStatus[];

    @IsOptional()
    @Transform(({ value }) =>
        Array.isArray(value)
            ? value
            : String(value).split(',').map((item) => item.trim()),
    )
    @IsArray()
    area?: Area[];

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit = 10;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    offset = 0;

    @IsOptional()
    @Transform(({ value }) =>
        Array.isArray(value)
            ? value
            : String(value).split(',').map((item) => item.trim()),
    )
    @IsArray()
    @IsString({ each: true })
    sort?: string[];
}