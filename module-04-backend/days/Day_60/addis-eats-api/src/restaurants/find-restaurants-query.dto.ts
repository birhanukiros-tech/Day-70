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

import { AREAS } from '../orders/order.types.js';
import type { Area } from '../orders/order.types.js';

export class FindRestaurantsQuery {
    @IsOptional()
    @Transform(({ value }) =>
        Array.isArray(value)
            ? value
            : String(value).split(',').map((item) => item.trim()),
    )
    @IsArray()
    @IsIn(AREAS, { each: true })
    area?: Area[];

    @IsOptional()
    @Transform(({ value }) =>
        Array.isArray(value)
            ? value
            : String(value).split(',').map((item) => item.trim()),
    )
    @IsArray()
    @IsString({ each: true })
    sort?: string[];

    @IsOptional()
    @Transform(({ value }) =>
        Array.isArray(value)
            ? value
            : String(value).split(',').map((item) => item.trim()),
    )
    @IsArray()
    @IsString({ each: true })
    fields?: string[];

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
}