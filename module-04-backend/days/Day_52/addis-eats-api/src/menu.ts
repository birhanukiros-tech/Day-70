type Dish = {
    name:string;
    price:number;
    category: 'Vegetarian' | 'Non-Vegetarian';
}

const menu: Dish[] =[
    {name:'Doro Wot', price: 180, category:'Non-Vegetarian'},
    {name:'Shiro', price: 70, category:'Vegetarian'},
    {name:'Tibs', price: 200, category:'Non-Vegetarian'},
    {name:'Misi Wot', price: 90, category:'Vegetarian'},
    {name:'Kitfo', price: 250, category:'Non-Vegetarian'},
    {name:'Firfir', price: 120, category:'Vegetarian'},
    {name:'Dulet', price: 180, category:'Non-Vegetarian'},
    {name:'Genfo', price: 80, category:'Vegetarian'},
];

function getAffordableDishes(maxPrice: number): Dish[] {
    return menu.filter((dish) => dish.price <= maxPrice);
}

function getVegetarianDishes(): Dish[] {
    return menu.filter((dish) => dish.category === "Vegetarian");
}

function getTotalMenuPrice(): number{
    return menu.reduce((total,dish) =>total + dish.price,0);
}

function formatETB(amount: number): string {
return new Intl.NumberFormat('en-ET', { 
    style: 'currency',
     currency: 'ETB',
     }).format(amount);
    }


    console.log('========== ADDIS EATS MENU ==========');

menu.forEach((dish) => {
  console.log(`${dish.name}: ${formatETB(dish.price)}`);
});

console.log('\n========== AFFORDABLE DISHES ==========');

getAffordableDishes(100).forEach((dish) => {
  console.log(`${dish.name}: ${formatETB(dish.price)}`);
});

console.log('\n========== VEGETARIAN DISHES ==========');

getVegetarianDishes().forEach((dish) => {
  console.log(`${dish.name}: ${formatETB(dish.price)}`);
});

console.log('\n========== TOTAL MENU PRICE ==========');

console.log(formatETB(getTotalMenuPrice()));