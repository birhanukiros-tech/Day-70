
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsInt,
  Min,
  IsArray,
  ArrayNotEmpty,
} from 'class-validator';

import { AREAS } from './order.types.js';
import { IsTeleBirrNumber } from '../common/validators/custom-validators.js';

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  customerName!: string;

  @IsIn(AREAS)
  area!: (typeof AREAS)[number];

  @IsInt()
  @Min(1)
  restaurantId!: number;

  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  @Min(1, { each: true })
  dishIds!: number[];

  @IsOptional()
  @IsString()
  @IsTeleBirrNumber()
  teleBirrPhone?: string;
}
