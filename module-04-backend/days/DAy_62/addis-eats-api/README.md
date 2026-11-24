# Addis Eats API

A RESTful food delivery API built with **NestJS, TypeScript, and Node.js** for the Addis Eats platform.

The API supports restaurant management, dish management, customer orders, JWT authentication, role-based authorization, structured logging, and interactive API documentation.

## 1. Project Setup

### Requirements
- Node.js
- npm

### Install dependencies

```bash
npm install
```

### Environment Configuration

Create a local `.env` file in the project root.

| Variable | Description | Default |
|---|---|---|
| `PORT` | Application port | `3000` |
| `JWT_ACCESS_SECRET` | Secret used to sign access tokens | No default |
| `JWT_REFRESH_SECRET` | Secret used to sign refresh tokens | No default |
| `LOG_LEVEL` | Pino logging level | `info` |
| `NODE_ENV` | Application environment | Development |

Example `.env` configuration:

```env
PORT=3000
NODE_ENV=development
LOG_LEVEL=debug
JWT_ACCESS_SECRET=your_long_random_access_secret
JWT_REFRESH_SECRET=your_different_long_random_refresh_secret
```

The access and refresh secrets must be different and kept private.

The `.env.example` file provides a configuration template.

**Never commit your actual `.env` file or real secrets to Git.**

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

## 4. Authentication and Authorization

The API uses **JSON Web Tokens (JWT)** for authentication.

The authentication system supports:

- User registration.
- Password hashing with Argon2.
- User login.
- Access and refresh token generation.
- Refresh token verification and rotation.
- Logout and refresh-token invalidation.
- Protected routes using a global JWT authentication guard.
- Public routes using the `@Public()` decorator.
- Role-based authorization.

### Authentication Endpoints

Base path: `/api/v1/auth`

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Login and receive tokens | Public |
| POST | `/auth/refresh` | Refresh and rotate tokens | Public |
| GET | `/auth/me` | Get authenticated user information | JWT required |
| POST | `/auth/logout` | Invalidate the stored refresh token | JWT required |

### Register a User

Example request:

```http
POST /api/v1/auth/register
Content-Type: application/json
```

```json
{
  "email": "user@example.com",
  "password": "StrongPass123!"
}
```

The password is hashed using Argon2 before storage. The response does not expose the password hash.

### Login

Example request:

```http
POST /api/v1/auth/login
Content-Type: application/json
```

```json
{
  "email": "user@example.com",
  "password": "StrongPass123!"
}
```

A successful login returns:

- `accessToken`
- `refreshToken`

### Access Protected Endpoints

Protected endpoints require a JWT access token in the Authorization header.

```http
GET /api/v1/orders
Authorization: Bearer YOUR_ACCESS_TOKEN
```

PowerShell example:

```powershell
$headers = @{
    Authorization = "Bearer $($tokens.accessToken)"
}

Invoke-RestMethod `
    -Uri "http://localhost:3000/api/v1/auth/me" `
    -Headers $headers
```

### Refresh Tokens

Refresh tokens are verified against their stored Argon2 hash.

When a refresh request succeeds:
- A new access token is issued.
- A new refresh token is issued.
- The previous refresh token becomes invalid.

### Logout

Logout clears the user's stored refresh-token hash.

The existing access token remains valid until it expires. Logout does not instantly revoke an already-issued access token.

### Public and Protected Resources

| Resource | Authentication |
|---|---|
| Restaurants | Public |
| Dishes | Public |
| Restaurant menus | Public |
| Customer orders | JWT required |
| Authentication registration and login | Public |
| Authentication profile and logout | JWT required |

Some protected endpoints also require specific roles, such as staff access for deleting orders.

## 5. API Resources

| Resource | Base path | Description |
|---|---|---|
| Authentication | `/api/v1/auth` | Registration, login, refresh, profile, and logout |
| Restaurants | `/api/v1/restaurants` | Restaurant management |
| Dishes | `/api/v1/dishes` | Dish management |
| Customer Orders | `/api/v1/orders` | Order management |
| Restaurant Dishes | `/api/v1/restaurants/:id/dishes` | Restaurant menu items |

## 6. API Documentation — Swagger

Interactive API documentation is available during development at:

`http://localhost:3000/docs`

Swagger provides:
- Authentication and resource documentation.
- Documented API endpoints.
- Success and failure response descriptions.
- JWT Bearer authentication.
- Try it out functionality for testing API requests.

### Authorize Swagger

1. Open `/docs`.
2. Click **Authorize**.
3. Enter your access token.
4. Click **Authorize**, then **Close**.
5. Use **Try it out** to test protected endpoints.

Enter the access token itself; Swagger handles the `Bearer` prefix.

Swagger documentation is disabled when `NODE_ENV=production`.

## 7. OpenAPI Specification

The project includes a generated OpenAPI specification:

`openapi.json`

To regenerate it:

```bash
npm run openapi:export
```

This command builds the application and exports the Swagger document to `openapi.json`.

The generated specification documents JWT Bearer authentication instead of the previous API-key authentication.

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

# Build
npm run build
```

## 10. Project Structure

```text
src/
├── auth/
│   ├── dto/
│   ├── strategies/
│   ├── auth.controller.ts
│   ├── auth.module.ts
│   └── auth.service.ts
├── users/
│   ├── users.module.ts
│   └── users.service.ts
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

.env.example
openapi.json
docs/
└── api-standard.md
```

## 11. Day 60 — Logging & API Documentation

Day 60 introduced structured logging and API documentation.

### Implementation Checklist

- [x] Configure Pino structured logging.
- [x] Configure logging levels using `LOG_LEVEL`.
- [x] Enable development-only pretty logging.
- [x] Propagate request IDs into service logs.
- [x] Configure centralized sensitive-data redaction.
- [x] Configure Swagger UI at `/docs`.
- [x] Document resource endpoints.
- [x] Enable the NestJS Swagger CLI plugin.
- [x] Test Swagger Try it out.
- [x] Generate and commit `openapi.json`.
- [x] Disable Swagger in production.

## 12. Day 61 — JWT Authentication

Day 61 replaces API-key authentication with JWT-based authentication.

### Implementation Checklist

- [x] Install JWT, Passport, Argon2, and configuration dependencies.
- [x] Configure JWT access and refresh secrets.
- [x] Implement user registration.
- [x] Hash passwords using Argon2.
- [x] Implement user login.
- [x] Generate access and refresh tokens.
- [x] Implement JWT Passport strategy.
- [x] Pin JWT verification to HS256.
- [x] Implement global JwtAuthGuard.
- [x] Implement the `@Public()` decorator.
- [x] Protect customer order endpoints.
- [x] Implement the `/auth/me` endpoint.
- [x] Implement refresh-token rotation.
- [x] Implement logout and refresh-token invalidation.
- [x] Replace API-key Swagger configuration with Bearer authentication.
- [x] Remove ApiKeyGuard and API-key references.
- [x] Test registration, login, refresh, and logout.
- [x] Verify public and protected endpoints.
- [x] Generate and commit the updated OpenAPI specification.
- [x] Build the application successfully.

## 13. Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [NestJS Authentication](https://docs.nestjs.com/security/authentication)
- [NestJS Swagger Documentation](https://docs.nestjs.com/openapi/introduction)
- [Pino Documentation](https://getpino.io/)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [JSON Web Tokens](https://jwt.io/)

---

**Project:** Addis Eats API  
**Technology:** NestJS, TypeScript, Node.js  
**Module:** IBT College — Full-Stack Software Development  
**Assignment:** Day 61 — JWT Authentication
