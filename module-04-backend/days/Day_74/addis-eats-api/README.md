# Addis Eats API — Day 74

A versioned REST API built with **NestJS and Node.js** for the Addis Eats food ordering platform. It supports restaurant discovery, dish management, customer orders, authentication, authorization, background notifications, and order status management.

## Features

- Restaurant listing, filtering, and pagination.
- Dish listing, filtering, pagination, and updates.
- Restaurant-specific dish and order listings.
- User registration, login, token refresh, and logout.
- JWT authentication and role-based authorization.
- Order creation with server-calculated totals.
- Order-time dish price snapshots.
- Validation that ordered dishes belong to the selected restaurant.
- Order status transitions with centralized business rules.
- Order ownership and access policies.
- Structured logging and request tracking.
- Request ID propagation into background notification jobs.
- Background order notification processing.
- API documentation with Swagger and OpenAPI.
- Standardized error responses.
- Input validation and security controls.

## Technologies

- Node.js
- TypeScript
- NestJS
- Vitest
- JWT
- Pino Logger
- Swagger / OpenAPI
- Redis and background job infrastructure

## Project Setup

### Requirements

- Node.js
- npm

### Installation

```bash
npm install
```

### Environment Configuration

Create a `.env` file in the project root and configure the environment variables required by the application.

Do not commit passwords, secret keys, or other sensitive configuration values.

### Run the Application

Development mode:

```bash
npm run start:dev
```

Build the application:

```bash
npm run build
```

Run the tests:

```bash
npm test
```

Export the OpenAPI specification:

```bash
npm run openapi:export
```

## API Base URL

All API routes use the versioned prefix:

```text
/api/v1
```

For local development, the API uses the port configured in the application environment.

## API Documentation

Swagger documentation is available at:

```text
http://localhost:3000/api/docs
```

The exported OpenAPI specification is available in:

```text
openapi.json
```

The specification can be imported into Postman for API testing.

## Main API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Log in |
| POST | `/auth/refresh` | Refresh access tokens |
| GET | `/auth/me` | Get the authenticated user |
| POST | `/auth/logout` | Log out |
| GET | `/restaurants` | List restaurants |
| GET | `/restaurants/:id` | Get restaurant details |
| GET | `/restaurants/:id/dishes` | List restaurant dishes |
| GET | `/restaurants/:id/orders` | List restaurant orders |
| POST | `/restaurants` | Create a restaurant |
| GET | `/dishes` | List dishes |
| GET | `/dishes/:id` | Get dish details |
| POST | `/dishes` | Create a dish |
| PATCH | `/dishes/:id` | Update a dish |
| GET | `/orders` | List authenticated user's orders |
| POST | `/orders` | Create an order |
| GET | `/orders/:id` | Get an authorized order |
| PATCH | `/orders/:id/cancel` | Cancel an order |
| PATCH | `/orders/:id/status` | Update order status |
| POST | `/support-messages` | Submit a support message |
| GET | `/support-messages/:id` | Get a support message |

All endpoints are accessed under the `/api/v1` prefix.

## Capstone Improvements — Day 72 to Day 74

1. **Server-side order calculation:** Order totals are calculated using actual dish prices.
2. **Price snapshots:** Dish prices are saved with orders at creation time.
3. **Restaurant validation:** Orders cannot contain dishes belonging to another restaurant.
4. **Dish updates:** Added `PATCH /dishes/:id` with policy protection.
5. **Order status transitions:** Centralized allowed transitions in the `TRANSITIONS` object and tested all 36 combinations across six statuses.
6. **Pagination:** Collection endpoints return paginated `Page<T>` responses.
7. **Structured logging:** Application events are recorded using structured Pino logs.
8. **Request tracking:** Request IDs are included in HTTP request logging and propagated into background notification job data.
9. **Background notifications:** Order confirmation jobs are processed by the notification processor.
10. **API documentation:** Swagger documentation and an exported OpenAPI specification support API exploration and testing.
11. **Security review:** Authentication, authorization, validation, and sensitive-data logging considerations are documented.

## Order Statuses

The API supports six order statuses:

- `pending`
- `preparing`
- `ready`
- `on_the_way`
- `delivered`
- `cancelled`

Only permitted status transitions are accepted. Delivered and cancelled orders are terminal states.

## Testing

Run the complete test suite:

```bash
npm test
```

Build the application:

```bash
npm run build
```

API regression testing can also be performed using the project's Postman collection and Newman.

## Project Documentation

- `DESIGN.md` — Data model, endpoint contracts, architecture, design decisions, and known divergences.
- `GAPS.md` — Outstanding implementation gaps and limitations.
- `SECURITY.md` — Security controls and considerations.
- `demo.md` — Capstone demonstration steps.
- `openapi.json` — Exported OpenAPI specification.

## Project Goal

Addis Eats is developed as part of the IBT Qiyas Full-Stack Academy backend training. The project demonstrates practical backend development concepts, including REST API design, authentication, authorization, validation, business logic, background processing, logging, testing, documentation, and application architecture.