// Delivery areas

const AREAS =["Bole","Kazanchis","Piyassa","Saris"] as const;
 type Area = typeof AREAS[number];

 // order status

 type OrderStatus = 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled';

 // Dish type

type Dish = {
    name: string;
    priceSantim: number;
};

// Order type

type Order = {
    readonly id: string;
    customerName: string;
    area: Area;
    status: OrderStatus;
    dishes: Dish[];
    teleBirrPhone?: string;
    totalPriceSantim: number;
};

// Delivery fee function 

function deliveryFee(order: Order): number {
    if (order.totalPriceSantim >= 50000) {
        return 0;
    }
    return order.area === 'Bole' ? 4000 : 6000;
}

// status message 
 function statusMessage(status: OrderStatus): string {
    switch (status) {
        case 'pending':
            return 'Order is pending';
        case 'preparing':
            return 'Order is being prepared';
        case 'ready':
            return 'Order is ready for pickup';
        case 'delivered':
            return 'Order has been delivered';
        case 'cancelled':
            return 'Order has been cancelled';
        default:
            return 'Unknown order status';
    }
}

// format ETB function
 function formatETB(santim: number): string {
    return new Intl.NumberFormat('en-ET', {
        style: 'currency',
        currency: 'ETB'
    }).format(santim / 100);
}

// recepet function

function receipt(order: Order): string {
  const fee = deliveryFee(order);

  const items = order.dishes
    .map(
      dish =>
        `- ${dish.name}: ${formatETB(dish.priceSantim)}`
    )
    .join("\n");

  return `
Receipt
========
Order ID: ${order.id}
Customer: ${order.customerName}
Area: ${order.area}
Status: ${statusMessage(order.status)}

Items:
${items}

Subtotal: ${formatETB(order.totalPriceSantim)}
Delivery Fee: ${formatETB(fee)}
Grand Total: ${formatETB(order.totalPriceSantim + fee)}
`.trim();
}