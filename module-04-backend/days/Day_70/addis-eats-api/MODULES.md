# Module Inventory — Addis Eats API

| Module | Imports | Responsibility |
|---|---|---|
| AppModule | All feature modules | Root application |
| AuthModule | UsersModule | Authentication |
| UsersModule | None | User management |
| RestaurantsModule | None | Restaurant management |
| DishesModule | RestaurantsModule | Dish management |
| OrdersModule | EmailModule, AuthModule, RestaurantsModule | Order management |
| EmailModule | UsersModule, RestaurantsModule | Notifications |
| PaymentsModule | None | Payments |
| StorageModule | RestaurantsModule, DishesModule | File storage |
| SupportModule | BullModule | Support processing |

## Dependency Graph

```mermaid
graph TD
App[AppModule] --> Auth[AuthModule]
App --> Users[UsersModule]
App --> Restaurants[RestaurantsModule]
App --> Dishes[DishesModule]
App --> Orders[OrdersModule]
App --> Email[EmailModule]
App --> Payments[PaymentsModule]
App --> Storage[StorageModule]
App --> Support[SupportModule]
Auth --> Users
Dishes --> Restaurants
Orders --> Email
Orders --> Auth
Orders --> Restaurants
Email --> Users
Email --> Restaurants
Storage --> Restaurants
Storage --> Dishes
```
