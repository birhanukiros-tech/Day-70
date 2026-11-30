import { Transform, Type } from 'class-transformer';
import {
    IsArray,
    IsInt,
    IsOptional,
    IsString,
    Max,
    Min,
} from 'class-validator';

export class FindDishesQuery {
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
    @Type(() => Number)
    @IsInt()
    @Min(0)
    minPrice?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    maxPrice?: number;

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