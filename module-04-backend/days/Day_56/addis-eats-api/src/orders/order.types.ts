// Delivery areas
export const AREAS = ["Bole", "Kazanchis", "Piyassa", "Saris"] as const;

export type Area = typeof AREAS[number];

// Order status
export type OrderStatus =
    | "pending"
    | "preparing"
    | "ready"
    | "delivered"
    | "cancelled";

// Dish type
export type Dish = {
    name: string;
    priceSantim: number;
};

// Order type
export type Order = {
    readonly id: string;
    restaurantId: number;
    customerName: string;
    area: Area;
    status: OrderStatus;
    dishes: Dish[];
    teleBirrPhone?: string;
    totalPriceSantim: number;
};