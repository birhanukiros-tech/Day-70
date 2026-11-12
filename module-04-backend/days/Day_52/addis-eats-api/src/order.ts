type Area = 'Bole' | 'Kazanchis' | 'Saris' | 'Megenagna' | 'CMC';    

type OrderStatus = 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled';

type Dish = {
    name:string;
    priceSantim: number;
};

type Order = {
    customer:string;
    area: Area;
    dishes: Dish[];
    status: OrderStatus;
}

function delieveryFee(area: Area): number {
    if(area === 'Bole') {
        return 5000;
    }
    return  7000;
}

function StatusMessage(status: OrderStatus): string {
    switch(status) {
        case 'pending':
            return 'waiting for restaurant confirmation';
        case 'preparing':
            return 'Food is being prepared';
        case 'ready':
            return 'Order is ready for pickup';
        case 'delivered':
            return 'Order has been delivered';
        case 'cancelled':
            return 'Order has been cancelled';
        default:{
            const impossible: never = status;
            return impossible;
        }
            
    }
}

function formtETB(santim: number): string {
    return new Intl.NumberFormat('en-ET', { 
        style: 'currency',
         currency: 'ETB'
         }).format(santim / 100);
}

const Order: Order = {
    customer: 'Birhanu Kiros',
    area: 'Bole',
    status: "preparing",
    dishes: [

        { name: 'Doro Wat', priceSantim: 18000 },
        {name: "Shiro", priceSantim: 7000},
    ]
};

const foodTotal = Order.dishes.reduce(
    (sum, dish) => sum + dish.priceSantim, 0,
);

const delivery = delieveryFee(Order.area);

const grandTotal = foodTotal + delivery;

const receipt = `
===========Addis Eats===========
Customer: ${Order.customer}
Area: ${Order.area}
Status: ${StatusMessage(Order.status)}

Food total : ${formtETB(foodTotal)}
Delivery : ${formtETB(delivery)}
Grand Total : ${formtETB(grandTotal)}
======================================
`;

console.log(receipt);