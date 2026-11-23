import { Type } from 'class-transformer';
import {
    IsIn,
    IsInt,
    IsOptional,
    Max,
    Min,
} from 'class-validator';

import { AREAS } from '../orders/order.types.js';
import type { Area } from '../orders/order.types.js';

export class FindRestaurantsQuery {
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
}