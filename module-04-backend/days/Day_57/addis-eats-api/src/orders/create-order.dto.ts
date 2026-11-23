import {
    IsIn,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    Matches,
    Min,
} from "class-validator";

import { AREAS } from "./order.types.js";

export class CreateOrderDto {
    @IsString()
    @IsNotEmpty()
    customerName!: string;

    @IsIn(AREAS)
    area!: (typeof AREAS)[number];

    @IsInt()
    @Min(1)
    restaurantId!: number;

    @IsInt()
    @Min(0)
    totalSantim!: number;

    @IsOptional()
    @IsString()
    @Matches(/^(09|07)\d{8}$/)
    teleBirrPhone?: string;
}