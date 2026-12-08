import { IsEnum } from 'class-validator';

export enum TriageCategory {
  ORDER = 'ORDER',
  DELIVERY = 'DELIVERY',
  PAYMENT = 'PAYMENT',
  ACCOUNT = 'ACCOUNT',
  OTHER = 'OTHER',
}

export enum TriageUrgency {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export class TriageResultDto {
  @IsEnum(TriageCategory)
  category!: TriageCategory;

  @IsEnum(TriageUrgency)
  urgency!: TriageUrgency;
}