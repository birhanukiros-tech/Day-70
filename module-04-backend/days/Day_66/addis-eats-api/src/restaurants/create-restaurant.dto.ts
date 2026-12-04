import { IsBoolean, IsIn, IsString, Length } from 'class-validator';
import { AREAS } from '../orders/order.types.js';

export class CreateRestaurantDto {
    @IsString()
    @Length(2, 80)
    name!: string;

    @IsIn(AREAS)
    area!: (typeof AREAS)[number];

    @IsBoolean()
    isOpen!: boolean;
}