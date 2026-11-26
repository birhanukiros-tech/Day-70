import type { Area } from "../orders/order.types.js";

export type Restaurant = {
    readonly id: number;
    name: string;
    area: Area;
    isOpen: boolean;
    imageKey?: string;
    thumbnailKey?: string;
};