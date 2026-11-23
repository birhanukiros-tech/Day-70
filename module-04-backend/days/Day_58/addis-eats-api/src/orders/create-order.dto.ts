
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsInt,
  Min,
} from 'class-validator';

import { AREAS } from './order.types.js';
import {
  IsSantimAmount,
  IsTeleBirrNumber,
} from '../common/validators/custom-validators.js';

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  customerName!: string;

  @IsIn(AREAS)
  area!: (typeof AREAS)[number];

  @IsInt()
  @Min(1)
  restaurantId!: number;

  @IsSantimAmount()
  totalSantim!: number;

  @IsOptional()
  @IsString()
  @IsTeleBirrNumber()
  teleBirrPhone?: string;
}
