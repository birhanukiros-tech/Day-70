# Addis Eats API — Postman Testing Documentation

**Base URL:** `http://localhost:3000/api/v1`

**Testing Tool:** Postman  
**Collection:** Addis-eats-api

This document records the API tests performed from Day 60 to Day 65, including their results and screenshot evidence.

---

## Day 60 — API Logging and Monitoring

| Test | Description | Expected Result |
|---|---|---|
| Health Check | Verify API health endpoint | Successful health response |
| Registration Logging | Register a user and verify request logging | Registration succeeds and request is logged |
| Request ID | Verify request ID handling | Request ID is returned |
| Timeout Test | Test delayed endpoint | Request returns `408 Request Timeout` |

**Evidence:**
- [Health Check](evidence/Day_60/Day60-HealthCheck.png)
- [Registration Logging](evidence/Day_60/Day60-Registration-Logging.png)
- [Request ID](evidence/Day_60/Day60-Request-ID.png)
- [Timeout Test](evidence/Day_60/Day60-Timeout-Test.png)

---

## Day 61 — Authentication

| Test | Description | Expected Result |
|---|---|---|
| Register | Create a new account | User registered successfully |
| Login | Authenticate user | Access and refresh tokens returned |
| Get Profile | Retrieve authenticated user's profile | Profile returned |
| Refresh Token | Generate a new access token | Token refreshed successfully |
| Logout | Invalidate refresh token | Logout successful |
| Refresh After Logout | Attempt to reuse invalidated refresh token | Request rejected |

**Evidence:**
- [Register](evidence/Day_61/Day61-Register.png)
- [Login](evidence/Day_61/Day61-Login.png)
- [Get Profile](evidence/Day_61/Day61-Get-Profile.png)
- [Refresh Token](evidence/Day_61/Day61-Refresh-Token.png)
- [Logout](evidence/Day_61/Day61-Logout.png)
- [Refresh After Logout](evidence/Day_61/Day61-Refresh-After-Logout.png)

---

## Day 62 — Order Management

| Test | Description | Expected Result |
|---|---|---|
| Create Order | Submit a new order | Order created successfully |
| Get Order | Retrieve an order | Order details returned |
| Valid Status Transition | Update order using an allowed transition | Status updated successfully |
| Invalid Status Transition | Attempt an invalid transition | Request rejected |

**Evidence:**
- [Create Order](evidence/Day_62/Day62-Create-Order.png)
- [Get Order](evidence/Day_62/Day62-Get-Order.png)
- [Valid Status Transition](evidence/Day_62/Day62-Valid-Status-Transition.png)
- [Invalid Status Transition](evidence/Day_62/Day62-Invalid-Status-Transition.png)

---

## Day 63 — Role-Based Order Authorization

| Test | Description | Expected Result |
|---|---|---|
| Customer Login | Authenticate as customer | Login successful |
| Customer Read Own Order | Access own order | Order returned |
| Customer Forbidden Order | Attempt to access another user's order | `403 Forbidden` |
| Customer Cancel Own Order | Cancel own order | Cancellation successful |
| Customer Forbidden Cancellation | Attempt unauthorized cancellation | `403 Forbidden` |
| Restaurant Login | Authenticate as restaurant user | Login successful |
| Restaurant Read Own Order | Access restaurant's order | Order returned |
| Restaurant Forbidden Order | Attempt to access unauthorized order | `403 Forbidden` |
| Courier Login | Authenticate as courier | Login successful |
| Courier Read Assigned Order | Access assigned order | Order returned |
| Courier Update Order Status | Update assigned order status | Status updated |
| Staff Read Any Order | Access an order as staff | Order returned |

**Evidence:**
- [Customer Login](evidence/Day_63/Day63-customer-login.png)
- [Customer Read Own Order](evidence/Day_63/Day63-Customer-Read-Own-Order.png)
- [Customer Forbidden Order](evidence/Day_63/Day63-Customer-Forbidden-Order.png)
- [Customer Cancel Own Order](evidence/Day_63/Day63-Customer-Cancel-Own-Order.png)
- [Customer Forbidden Cancellation](evidence/Day_63/Day63-Customer-Forbidden-Cancellation.png)
- [Restaurant Login](evidence/Day_63/Day63-retstaurant-login.png)
- [Restaurant Read Own Order](evidence/Day_63/Day63-Restaurant-Read-Own-Order.png)
- [Restaurant Forbidden Order](evidence/Day_63/Day63-Restaurant-Forbidden-Order.png)
- [Courier Login](evidence/Day_63/Day63-Courier Login.png)
- [Courier Read Assigned Order](evidence/Day_63/Day63-Courier-Read-Assigned-Order.png)
- [Courier Update Order Status](evidence/Day_63/Day63-Courier-Update-Order-Status.png)
- [Staff Read Any Order](evidence/Day_63/Day63-Staff-Read-Any-Order.png)

---

## Day 64 — Image Uploads

| Test | Description | Expected Result |
|---|---|---|
| Get Dish | Retrieve dish before upload | Dish details returned |
| Valid Restaurant Image | Upload a valid restaurant image | Upload successful |
| Invalid Restaurant Image | Upload a non-image file | `422 Unprocessable Entity` |
| Oversized Image | Upload an image exceeding the size limit | `413 Payload Too Large` |
| Unauthorized Restaurant Upload | Upload without authentication | `401 Unauthorized` |
| Valid Dish Image | Upload a valid dish image | Upload successful |
| Invalid Dish Image | Upload an invalid file | `422 Unprocessable Entity` |
| Unauthorized Dish Upload | Upload without authentication | `401 Unauthorized` |

**Evidence:**
- [Get Dish](evidence/Day_64/Day64-get-dish.png)
- [Valid Restaurant Image](evidence/Day_64/Day64-Valid-Restaurant-Image-Upload.png)
- [Invalid Restaurant Image](evidence/Day_64/Day64-Invalid-File-Upload.png)
- [Oversized Image](evidence/Day_64/Day64-Oversized-Image-Upload.png)
- [Unauthorized Restaurant Upload](evidence/Day_64/Day64-Unauthorized-Image-Upload.png)
- [Valid Dish Image](evidence/Day_64/Day64-Valid-Dish-Image-Upload.png)
- [Invalid Dish Image](evidence/Day_64/Day64-Invalid-Dish-Image-Upload.png)
- [Unauthorized Dish Upload](evidence/Day_64/Day64-Unauthorized-Dish-Image-Upload.png)

---

## Day 65 — Order Confirmation Email and Notifications

| Test | Description | Expected / Actual Result |
|---|---|---|
| Create Order | Create an order to trigger an order confirmation notification | `201 Created` |
| Email Generation | Generate the order confirmation email | HTML and plain-text files saved in `./tmp/mail` |
| Recipient Privacy | Verify notification logging | Email address is masked; full address is not logged |
| Broken Mailer | Simulate an email service failure during order creation | Order still returns `201 Created`; error is caught and logged |
| Notification Idempotency | Call `orderPlaced` twice for the same order | Notification is processed only once |
| Build | Run the NestJS production build | Build successful |
| Automated Tests | Run the complete Vitest test suite | 8 test files passed; 10 tests passed |

**Implementation notes:**

- `OrderService` triggers the notification after creating an order.
- `OrdersController` does not directly handle email notifications.
- `NotificationsService` retrieves the customer's email from the order owner.
- `ConsoleMailerService` saves HTML and plain-text email files locally for development; no real email is sent.
- Notification failures are caught and logged without failing order creation.
- Notification idempotency prevents duplicate processing for the same order.
- The `/tmp/` directory is excluded from Git through `.gitignore`.

**Screenshot Evidence:**

- [Create Order and Email Trigger](evidence/Day_65/Day65-Create-Order-Email-Trigger.png)
- [Broken Mailer — Error Log](evidence/Day_65/day65-broken-mailer-error-log.png)
- [Broken Mailer — Order Returns 201](evidence/Day_65/day65-broken-mailer-postman-201-created.png)
- [Generated HTML and Text Email Files](evidence/Day_65/day65-generated-email-files.png)
- [Notification Idempotency Tests](evidence/Day_65/day65-notifications-idempotency-tests.png)

**Status:** Day 65 backend notification implementation, build, and automated tests completed.

## Testing Summary

Postman and automated testing covered:

- API health and monitoring
- Authentication and authorization
- Order management and status transitions
- Role-based order access
- Restaurant and dish image uploads
- Order confirmation email generation and notification handling

Day 65 notification testing verified local HTML and plain-text email generation, recipient privacy, failure handling, and idempotency.

**Automated Test Results:**
- Production build: Successful
- Test files: 8 passed
- Tests: 10 passed

Screenshot evidence is organized by day in the `evidence/` directory.

**Note:** Day 65 uses `ConsoleMailerService` for local development. Real email provider integration is not part of this implementation.