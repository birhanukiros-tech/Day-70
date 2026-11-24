# Addis Eats API — Day 62

A RESTful food delivery API built with **NestJS, TypeScript, and Node.js**. This version extends the Day 61 API with role-based access control and resource-level authorization.

## 1. Project Setup

### Requirements
- Node.js
- npm

### Install dependencies

```bash
npm install
```

### Run the development server

```bash
npm run start:dev
```

### Build the project

```bash
npm run build
```

## 2. API Documentation

Swagger UI:

```text
http://localhost:3000/api/docs
```

Use the **Authorize** button to provide a JWT access token when testing protected endpoints.

## 3. Authentication

The API uses JWT access and refresh tokens.

Authentication features include:
- User registration
- User login
- Access token validation
- Refresh token rotation
- Logout
- Protected user profile

## 4. User Roles

The API supports four roles:

| Role | Permissions |
|---|---|
| customer | Create orders, read own orders, cancel own pending orders |
| courier | Read assigned orders and update permitted delivery statuses |
| restaurant | Read orders belonging to their restaurant |
| staff | Access all orders and perform staff-only operations |

Users may also have a `restaurantId` associated with their account.

## 5. Authorization

Day 62 introduces role-based and resource-level authorization.

### Role-based authorization
- `@Roles()` decorator defines the required roles.
- `RolesGuard` checks whether the authenticated user has permission.
- `@Public()` marks routes that do not require authentication.

### Order policy authorization

The `OrderPolicy` checks whether a user can perform an action on a particular order.

Supported actions:
- `read`
- `cancel`
- `updateStatus`

### Order policy guard

`OrderPolicyGuard` loads the requested order, checks the authorization policy, and attaches the authorized order to the request.

The `@CheckPolicy()` decorator identifies the action to check.

Unauthorized order access returns a not-found response.

## 6. Order Access Rules

- Customers can read their own orders.
- Customers can cancel their own pending orders.
- Couriers can read orders assigned to them.
- Couriers can update assigned orders when their status is `preparing` or `on_the_way`.
- Restaurants can read orders belonging to their restaurant.
- Staff can access all orders.

## 7. Test Accounts

The application seeds the following test accounts:

| Role | Email |
|---|---|
| Customer | customer@addiseats.com |
| Courier | courier@addiseats.com |
| Restaurant | restaurant@addiseats.com |
| Staff | staff@addiseats.com |

**Password for all test accounts:**

```text
Password123!
```

## 8. Main Order Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/orders` | List orders according to user permissions |
| GET | `/api/v1/orders/:id` | Read an authorized order |
| POST | `/api/v1/orders` | Create an order (customer) |
| PATCH | `/api/v1/orders/:id/cancel` | Cancel an eligible order |
| PATCH | `/api/v1/orders/:id/status` | Update an assigned order's status |
| DELETE | `/api/v1/orders/:id` | Delete an order (staff) |

## 9. Technology Stack

- Node.js
- NestJS
- TypeScript
- JWT Authentication
- Passport
- Swagger / OpenAPI
- In-memory order repository

## 10. Day 62 Learning Outcomes

- Implement role-based access control.
- Protect routes using guards and decorators.
- Implement resource-level authorization.
- Apply order ownership and assignment rules.
- Restrict access according to user roles.
- Document protected API endpoints using Swagger.
