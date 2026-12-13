# Integration Inventory — Addis Eats API

| Concern | What exists | Since | Owned by |
|---|---|---|---|
| Resources | Restaurants, dishes, orders, users | Day 55 | src/restaurants, src/dishes, src/orders, src/users |
| Validation | DTOs, global ValidationPipe, custom validators | Day 58 | src/common/validators, DTO folders, src/app.module.ts |
| Errors | One exception filter, consistent error response, request IDs | Day 58 | src/common/filters, request ID middleware |
| Logging | Pino, redaction, logging interceptor | Day 60 | src/app.module.ts, src/common/interceptors |
| Docs | Swagger documentation and environment gating | Day 60 | src/swagger.setup.ts |
| Authentication | Argon2, JWT access and refresh tokens | Day 61 | src/auth, src/users |
| Authorization | Roles, ownership, policy object and guards | Day 62 | src/common/policies, src/common/guards |
| Security | Helmet, CORS, throttling, request limits | Day 63 | src/main.ts, src/app.module.ts |
| Storage | Storage interface, local adapter, Sharp | Day 64 | src/storage |
| Notifications | Mailer interface, templates, notification queue | Day 65 | src/email |
| Real-time | Gateway, rooms, event bus | Day 66 | starter/gateway, starter/events.ts, src/orders |
| AI | AI interface, fake provider, prompts and triage | Day 67 | src/support/ai, prompts |
| Jobs | BullMQ queues, processors, orphan scheduler | Day 68 | src/scheduler, src/support, src/email |
| Tests | Vitest specifications and Newman collection | Day 69 | src/**/*.spec.ts, postman/collections |
