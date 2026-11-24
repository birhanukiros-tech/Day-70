
export const AREAS = ['Bole', 'Kazanchis', 'Piyassa', 'Saris'] as const;

export type Area = (typeof AREAS)[number];

export type OrderStatus =
  | 'pending'
  | 'preparing'
  | 'ready'
  | 'on_the_way'
  | 'delivered'
  | 'cancelled';

export type Dish = {
  name: string;
  priceSantim: number;
};

export type Order = {
  readonly id: string;
  restaurantId: number;
  customerId: number;
  courierId?: number;
  customerName: string;
  area: Area;
  status: OrderStatus;
  dishes: Dish[];
  teleBirrPhone?: string;
  totalPriceSantim: number;
};
