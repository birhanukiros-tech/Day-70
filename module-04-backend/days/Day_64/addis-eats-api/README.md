# Addis Eats API — Day 63

A RESTful food delivery API built with **NestJS, TypeScript, and Node.js**. This version extends Day 62 with API security hardening, secure HTTP headers, restricted CORS, rate limiting, request body limits, and validation protections.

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

Authentication endpoints are protected by strict rate limiting.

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

## 7. API Security — Day 63

### Security headers
- Helmet middleware enabled.
- `X-Powered-By` header removed.
- HSTS and additional security headers enabled.

### CORS
- Restricted to explicitly approved origins.
- Credentials enabled.
- Allowed methods: `GET`, `POST`, `PATCH`, `DELETE`.
- Allowed headers: `Content-Type`, `Authorization`.

### Rate limiting
- Global limit: 300 requests per minute.
- Strict rate limiting on registration, login and refresh.
- Health endpoint exempted from throttling.

### Request protection
- Request body size limited to 1 MB.
- DTO whitelist validation enabled.
- Non-whitelisted properties rejected.
- Request IDs included in error responses.

### Rate-limit error handling
- HTTP 429 response for exceeded limits.
- `Retry-After` response header.
- Structured error responses containing request ID.

### Security verification
Security checks were performed locally for:
- Helmet security headers.
- Removal of `X-Powered-By`.
- Restricted CORS origins.
- Login rate limiting.
- Health endpoint accessibility.
- `Retry-After` and request ID on rate-limit errors.

Detailed security check results are documented in `SECURITY.md`.

## 8. Test Accounts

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

## 9. Main Order Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/v1/orders` | List orders according to user permissions |
| GET | `/api/v1/orders/:id` | Read an authorized order |
| POST | `/api/v1/orders` | Create an order (customer) |
| PATCH | `/api/v1/orders/:id/cancel` | Cancel an eligible order |
| PATCH | `/api/v1/orders/:id/status` | Update an assigned order's status |
| DELETE | `/api/v1/orders/:id` | Delete an order (staff) |

## 10. Technology Stack

- Node.js
- NestJS
- TypeScript
- JWT Authentication
- Passport
- Helmet
- `@nestjs/throttler`
- Swagger / OpenAPI
- In-memory order repository

## 11. Day 63 Learning Outcomes

- Harden a NestJS API using Helmet.
- Configure restrictive CORS policies.
- Implement global and strict rate limiting.
- Exempt public health endpoints from throttling.
- Enforce request body size limits.
- Configure validation to reject non-whitelisted fields.
- Handle rate-limit errors with `Retry-After`.
- Include request IDs in structured error responses.
- Verify API security protections locally.
