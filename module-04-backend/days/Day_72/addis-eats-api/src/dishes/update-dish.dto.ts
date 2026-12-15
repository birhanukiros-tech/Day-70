import {
  IsInt,
  IsOptional,
  IsString,
  Min,
  IsNotEmpty,
} from 'class-validator';

export class UpdateDishDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  priceSantim?: number;
}