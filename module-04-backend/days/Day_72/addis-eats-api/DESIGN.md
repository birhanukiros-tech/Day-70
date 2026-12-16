# Addis Eats API — Design

> Day 71 reverse-architecture document. This describes the intended model and records where the current implementation differs.

## 1. Purpose and Scope

Addis Eats is a versioned NestJS REST API for restaurant discovery, dish browsing, customer ordering, order management, support messages, image uploads, notifications, and realtime order updates. The API is organized around controllers, application services, domain rules, and infrastructure providers. This module documents the system already built so future developers can understand its data, routes, architecture, and design decisions.

Out of scope: real payment-provider integration and durable PostgreSQL persistence. The current project uses local repository implementations; database schema and durable persistence are planned for Module 5.

## 2. Data Model

### Entity relationship diagram

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER o|--o{ ORDER : delivers
    USER ||--o| RESTAURANT : owns
    RESTAURANT ||--o{ DISH : offers
    RESTAURANT ||--o{ ORDER : receives
    ORDER ||--|{ ORDER_LINE : contains
    DISH ||--o{ ORDER_LINE : referenced_by
    USER ||--o{ SUPPORT_MESSAGE : sends
```

The relational model above is the intended Module 5 design. An OrderLine is a separate record for each dish in an order. It stores quantity and the unit price captured when the order is placed, so later menu-price changes do not rewrite order history. The current code still represents order dishes as an embedded array; this difference is recorded in Section 7.

### Main entities

| Entity | Important fields | Purpose |
|---|---|---|
| User | id, email, passwordHash, roles, restaurantId, refreshHash | Customer, courier, restaurant owner, or staff account |
| Restaurant | id, name, area, isOpen, imageKey | Restaurant profile and availability |
| Dish | id, restaurantId, name, priceSantim, imageKey | A menu item belonging to one restaurant |
| Order | id, restaurantId, customerId, courierId, status, totalPriceSantim | A customer purchase handled by a restaurant and possibly a courier |
| OrderLine | id, orderId, dishId, quantity, unitPriceSantim | A dish and its price at order time |
| SupportMessage | id, userId, message | A support request linked to its sender |

### Invariants and enforcement

| Rule that must always hold | Enforcement point |
|---|---|
| An order has at least one line | Order DTO validation |
| Every line quantity is at least 1 | Order DTO validation |
| Order total equals the sum of its line totals | OrdersService when creating an order |
| Every ordered dish belongs to the order restaurant | OrdersService when creating an order |
| Order status changes only through allowed transitions | OrdersService status transition map |
| DELIVERED and CANCELLED are terminal states | Status transition map |
| User email is unique | UsersService registration; database constraint in Module 5 |

### Order status machine — actual code transitions

| Current status | Allowed next status |
|---|---|
| PENDING | PREPARING, CANCELLED |
| PREPARING | READY, ON_THE_WAY, CANCELLED |
| READY | ON_THE_WAY, CANCELLED |
| ON_THE_WAY | DELIVERED |
| DELIVERED | None — terminal |
| CANCELLED | None — terminal |

Only the transitions listed above are allowed. DELIVERED and CANCELLED are terminal states.

### Entity and response field mapping

| Field | Stored internally | Returned in response |
|---|---|---|
| User.passwordHash | Yes | Never |
| User.refreshHash | Yes | Never |
| Restaurant.imageKey | Yes | Use a public image URL instead |
| Dish.imageKey | Yes | Use a public image URL instead |
| Order dishes | Current embedded array | Array in the order response |
| Money values | Integer santim fields | Santim-based API values |

## 3. Endpoint Contract

All routes use the `/api/v1` prefix. Auth means the actual access rule in the current controllers. Refusal codes list the main expected failures.

| Route | Method | Auth | Success | Refuses with |
|---|---|---|---|---|
| / | GET | Public | 200 | — |
| /delay | GET | Bearer token | 200 | 401, 408 |
| /cpu/blocking | GET | Public | 200 | — |
| /cpu/worker | GET | Public | 200 | — |
| /auth/register | POST | Public | 201 UserDto | 400, 409, 429 |
| /auth/login | POST | Public | 200 TokenPair | 401, 429 |
| /auth/refresh | POST | Public | 200 TokenPair | 401 |
| /auth/me | GET | Bearer token | 200 UserDto | 401 |
| /auth/logout | POST | Bearer token | 200 | 401 |
| /restaurants | GET | Public | 200 Page<RestaurantDto> | — |
| /restaurants/:id | GET | Public | 200 RestaurantDto | 404 |
| /restaurants | POST | Public | 201 RestaurantDto | 400 |
| /restaurants/:id/image | POST | Restaurant or staff | 201 | 401, 403, 404, 413 |
| /restaurants/:id/orders | GET | Public | 200 Page<Order> | 404 |
| /restaurants/:id/dishes | GET | Public | 200 Page<Dish> | 404 |
| /dishes | GET | Public | 200 Page<Dish> | — |
| /dishes/:id | GET | Public | 200 DishDto | 404 |
| /dishes | POST | Public | 201 DishDto | 400 |
| /dishes/:id | PATCH | DishPolicy | 200 DishDto | 401, 403, 404 |
| /dishes/:id/image | POST | Restaurant or staff | 201 | 401, 403, 404, 413 |
| /orders | GET | Bearer token | 200 Page<Order> | 401 |
| /orders | POST | Customer role | 201 OrderDto | 400, 401, 403, 409 |
| /orders/:id | GET | OrderPolicy.read | 200 OrderDto | 401, 404 |
| /orders/:id/cancel | PATCH | OrderPolicy.cancel | 200 OrderDto | 401, 404, 409 |
| /orders/:id/status | PATCH | OrderPolicy.updateStatus | 200 OrderDto | 401, 403, 404, 409 |
| /orders/:id | DELETE | Staff role | 204 No body | 401, 403, 404 |
| /support-messages | POST | Public | 201 MessageDto | 400 |
| /support-messages/:id | GET | Public | 200 MessageDto | 404 |

## 4. Architecture

### Four-layer architecture

```mermaid
flowchart TD
    A["HTTP and WebSocket — Controllers and Gateways"]
    B["Application — Services and Use Cases"]
    C["Domain — Entities, Policies, and Status Rules"]
    D["Infrastructure — Repositories, Redis, Email, and Storage"]
    A --> B
    B --> C
    C --> D
```

Calls move downward. Controllers translate requests; services coordinate application rules; the domain holds business rules; infrastructure provides storage and external integrations. Lower layers must not import upper layers.

### Module dependency graph

```mermaid
flowchart TD
    APP[AppModule] --> AUTH[AuthModule]
    APP --> USERS[UsersModule]
    APP --> REST[RestaurantsModule]
    APP --> DISH[DishesModule]
    APP --> ORD[OrdersModule]
    APP --> EMAIL[EmailModule]
    APP --> SUPPORT[SupportModule]
    ORD --> AUTH
    ORD --> REST
    ORD --> EMAIL
    DISH --> REST
    EMAIL --> USERS
    EMAIL --> REST
```

OrdersModule depends on AuthModule, RestaurantsModule, and EmailModule. EmailModule depends on UsersModule and RestaurantsModule. RestaurantsModule does not import OrdersModule, avoiding the previous circular dependency.

## 5. Cross-Cutting Concerns

| Concern | Mechanism and behavior |
|---|---|
| Authentication | Global JwtAuthGuard; @Public() opts a route out. Protected routes require a valid token. |
| Authorization | @Roles() checks role access; OrderPolicy checks ownership and order actions. |
| Validation | Global ValidationPipe uses whitelist and transformation; undeclared fields are rejected. |
| Errors | AllExceptionsFilter returns a consistent statusCode, error, message, path, timestamp, and requestId envelope. |
| Logging | Pino provides structured logs, sensitive-field redaction, and request correlation. |
| Configuration | ConfigModule validates environment variables with Joi and fails at startup for invalid configuration. |
| Rate limiting | Global throttling limits request volume; authentication routes use stricter limits. |
| Async work | Redis-backed queue infrastructure handles background work; the WebSocket gateway sends order updates. |

## 6. Architecture Decision Records

### ADR 1 — Store money as integer santim

- Context: Floating-point values can introduce rounding errors in money calculations.
- Decision: Store prices, totals, and fees as integer santim.
- Consequence: Convert and format money only at the API boundary.
- Status: Accepted.

### ADR 2 — Return 404 for inaccessible resources

- Context: A caller should not learn that another users resource exists.
- Decision: Return 404 for resource-level ownership failures.
- Consequence: Resource existence is not disclosed; action-level permission failures may return 403.
- Status: Accepted.

### ADR 3 — Keep persistence behind repository interfaces

- Context: The current implementation uses local repository implementations.
- Decision: Services depend on repository abstractions rather than storage details.
- Consequence: PostgreSQL persistence can be introduced in Module 5 without rewriting business services.
- Status: Accepted.

### ADR 4 — Retry failed notifications

- Context: A temporary email or queue failure should not silently lose important work.
- Decision: Background notification work should be retried through the queue.
- Consequence: Consumers must handle retries safely and avoid duplicate side effects.
- Status: Accepted.

### ADR 5 — Do not integrate payments in this module

- Context: The current capstone focuses on ordering and backend architecture.
- Decision: Payment-provider integration remains out of scope.
- Consequence: Orders can be created without a live external payment transaction.
- Status: Accepted.

## 7. Known Divergences

These are differences between the documented target and the current code. Completed items are marked Done.

| # | Intended design | Current code | Planned day |
|---|---|---|---|
| 1 | Each order has OrderLine records with quantity and unitPriceSantim. | Order currently stores dishes in an embedded array without a separate OrderLine entity. | Day 72 |
| 2 | The server calculates the order total from its lines. | Order creation calculates the total from actual dish prices and stores order-time price snapshots. | Day 72 — Done |
| 3 | The documented status machine is enforced by one transition map. | TRANSITIONS defines the allowed transitions, and tests cover all 36 pairs in the six-status workflow. | Day 72 — Done |
| 4 | Every collection endpoint returns a paginated Page response. | All collection routes return Page responses. | Day 72 — Done |
| 5 | Dishes can be edited through an update endpoint. | PATCH /dishes/:id is protected by DishPolicy. | Day 72 — Done |
| 6 | Order cancellation is governed by the order ownership policy. | DELETE /orders/:id is currently restricted to the staff role. | Day 73 |
| 7 | A support message is linked to the user who sent it. | SupportMessageRecord currently has no userId field. | Day 74 |

The remaining divergences are planned for the next capstone days. The document describes the current system honestly and separates it from the intended relational design.