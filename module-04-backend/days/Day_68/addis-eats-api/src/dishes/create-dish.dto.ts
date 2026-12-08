import { IsInt, IsString, Min, IsNotEmpty } from 'class-validator';

export class CreateDishDto {
    @IsString()
    @IsNotEmpty()
    name!: string;

    @IsInt()
    @Min(1)
    priceSantim!: number;

    @IsInt()
    @Min(1)
    restaurantId!: number;
}