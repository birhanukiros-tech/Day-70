import {
    InMemoryOrderRepository,
    OrderService,
    type Order,
} from "./index.js";

const orders: Order[] = [
    {
        id: "1",
        customerName: "Abebe",
        area: "Bole",
        status: "pending",
        dishes: [
            { name: "Doro Wat", priceSantim: 25000 },
        ],
        teleBirrPhone: "0912345678",
        totalPriceSantim: 25000,
    },
];

const repository = new InMemoryOrderRepository(orders);

const service = new OrderService(repository);

console.log("Find order:", service.find(1));

console.log("All orders:", repository.all());

console.log("Delivery fees:", service.feesByArea());

console.log("Customer names:", service.summarise("customerName"));

console.log("Order totals:", service.summarise("totalPriceSantim"));