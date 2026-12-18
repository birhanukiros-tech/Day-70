# Day 74 — Capstone Demo

## 1. Start the application
```bash
npm run start:dev
```

## 2. Open Swagger
Visit `http://localhost:3000/api/docs`.

## 3. Prepare authentication
Register a test customer and log in to obtain an access token.

## 4. Create an order
Use the authenticated POST /api/v1/orders endpoint.

## 5. Inspect request tracing
Inspect application logs and verify the request ID across the HTTP request, notification queue, and processor logs.

## 6. Test unauthorized access
Send a request without valid authentication and verify that access is rejected.

## 7. Test validation and isolation
Submit invalid input and verify validation errors. Test that customers cannot access another customer's private resources.

## 8. Run final checks
```bash
npm run build
npm test
```

Confirm that all checks pass.

## Known limitation
Full end-to-end order tracing still requires verification with valid authentication credentials. See GAPS.md.