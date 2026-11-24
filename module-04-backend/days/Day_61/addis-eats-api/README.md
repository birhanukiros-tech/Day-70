# Addis Eats API

A RESTful food delivery API built with **NestJS, TypeScript, and Node.js** for the Addis Eats platform.

The API supports restaurant management, dish management, restaurant menus, customer orders, authentication, structured logging, and interactive API documentation.

## 1. Project Setup

### Requirements
- Node.js
- npm

### Install dependencies

```bash
npm install
```

### Environment Configuration

Configure the following environment variables:

| Variable | Description | Default |
|---|---|---|
| `PORT` | Application port | `3000` |
| `API_KEY` | API authentication key | No default |
| `LOG_LEVEL` | Pino logging level | `info` |
| `NODE_ENV` | Application environment | Development behavior |

Example PowerShell configuration:

```powershell
$env:PORT = "3000"
$env:API_KEY = "your-api-key"
$env:LOG_LEVEL = "debug"
$env:NODE_ENV = "development"
```

Do not commit real API keys or other secrets to Git.

## 2. Run the Application

```bash
# Development
npm run start

# Watch mode
npm run start:dev

# Production
npm run build
npm run start:prod
```

The API runs at:

`http://localhost:3000`

## 3. API Versioning

This project uses **URI versioning** with NestJS.

- Global prefix: `/api`
- Default API version: `v1`
- Example endpoint: `/api/v1/restaurants`

Unversioned API paths such as `/api/restaurants` are not supported.

See [docs/api-standard.md](docs/api-standard.md) for API naming conventions, HTTP methods, response shapes, query parameters, and status codes.

## 4. API Authentication

Protected endpoints use API-key authentication through the `x-api-key` request header.

Example:

```http
GET /api/v1/orders
x-api-key: your-api-key
```

PowerShell example:

```powershell
$headers = @{
    "x-api-key" = "your-api-key"
}

Invoke-RestMethod `
    -Uri "http://localhost:3000/api/v1/orders" `
    -Headers $headers
```

Some endpoints also require specific roles, such as staff access for deleting orders.

## 5. API Resources

| Resource | Base path | Description |
|---|---|---|
| Restaurants | `/api/v1/restaurants` | Restaurant management |
| Dishes | `/api/v1/dishes` | Dish management |
| Customer Orders | `/api/v1/orders` | Order management |
| Restaurant Dishes | `/api/v1/restaurants/:id/dishes` | Restaurant menu items |

## 6. API Documentation — Swagger

Interactive API documentation is available during development at:

`http://localhost:3000/docs`

Swagger provides:
- Four resource documentation sections.
- All 12 resource endpoints with summaries.
- Documented success and failure responses.
- API-key authorization.
- Try it out functionality for testing API requests.

### Authorize Swagger

1. Open `/docs`.
2. Click **Authorize**.
3. Enter your API key.
4. Click **Authorize**, then **Close**.
5. Use **Try it out** to test protected endpoints.

Swagger documentation is disabled when `NODE_ENV=production`.

## 7. OpenAPI Specification

The project includes a generated OpenAPI specification:

`openapi.json`

To regenerate it:

```bash
npm run openapi:export
```

This command builds the application and exports the Swagger document to `openapi.json`.

The NestJS Swagger CLI plugin is enabled with comment introspection.

## 8. Structured Logging

The application uses **Pino** through `nestjs-pino` for structured logging.

Features include:
- Configurable logging levels through `LOG_LEVEL`.
- Pretty-printed logs during development.
- Structured JSON logging in production.
- Request ID generation and propagation.
- Request correlation between HTTP logs and service logs.
- Centralized redaction of sensitive request fields.

### Sensitive Data Redaction

The logger redacts sensitive information, including:
- Authorization headers.
- `x-api-key` headers.
- Phone-related request fields.

Sensitive values must not appear in application logs.

## 9. Testing

Run the available test commands:

```bash
# Unit tests
npm run test

# Watch mode
npm run test:watch

# Test coverage
npm run test:cov

# End-to-end tests
npm run test:e2e

# Lint
npm run lint
```

## 10. Project Structure

```text
src/
├── common/
│   ├── decorators/
│   ├── filters/
│   ├── guards/
│   ├── interceptors/
│   └── pipes/
├── dishes/
├── orders/
├── restaurants/
├── payments/
├── app.controller.ts
├── app.module.ts
├── app.service.ts
├── main.ts
├── swagger.setup.ts
└── export-openapi.ts

openapi.json
docs/
└── api-standard.md
```

## 11. Day 60 — Logging & API Documentation

Day 60 introduces structured logging and API documentation.

### Implementation Checklist

- [x] Configure Pino structured logging.
- [x] Configure logging levels using `LOG_LEVEL`.
- [x] Enable development-only pretty logging.
- [x] Propagate request IDs into service logs.
- [x] Configure centralized sensitive-data redaction.
- [x] Configure Swagger UI at `/docs`.
- [x] Document all 12 resource endpoints.
- [x] Configure API-key authorization in Swagger.
- [x] Enable the NestJS Swagger CLI plugin.
- [x] Test Swagger Try it out.
- [x] Generate and commit `openapi.json`.
- [x] Disable Swagger in production.

## 12. Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [NestJS Swagger Documentation](https://docs.nestjs.com/openapi/introduction)
- [Pino Documentation](https://getpino.io/)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)

---

**Project:** Addis Eats API  
**Technology:** NestJS, TypeScript, Node.js  
**Module:** IBT College — Full-Stack Software Development  
**Assignment:** Day 60 — Logging & API Documentation