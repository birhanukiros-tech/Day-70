## Day 65 — Transactional Email Notifications

### Features
- Introduced a `MailerService` interface with a `send()` method.
- Implemented `ConsoleMailerService` to save email HTML and plain-text content in `./tmp/mail`.
- Added email masking to protect customer email addresses in logs.
- Created `NotificationsService` to compose and send order confirmation notifications.
- Retrieves the customer's email from the user who owns the order.
- Added HTML and plain-text order confirmation templates.
- Added `formatEtb()` to format order totals in Ethiopian Birr (ETB).
- Included an order link in the confirmation email.
- Email sending failures are caught and logged without failing order creation.
- Prevented duplicate notifications when `orderPlaced()` is called more than once for the same order.
- Added `/tmp/` to `.gitignore`.

### Email Flow
1. Customer creates an order.
2. NestJS creates and stores the order.
3. `OrdersController` triggers `NotificationsService`.
4. `NotificationsService` retrieves the order owner's email and restaurant details.
5. The service generates HTML and plain-text confirmation content.
6. `ConsoleMailerService` saves the email files in `./tmp/mail`.

### Email Components
- `MailerService` — defines the mailer contract.
- `ConsoleMailerService` — saves email content locally.
- `NotificationsService` — handles order confirmation notifications.
- `formatEtb()` — formats amounts in Ethiopian Birr.
- Order confirmation templates — generate HTML and plain-text emails.

### Testing
- Project build completed successfully.
- All 8 test files passed.
- All 10 tests passed.
- Notification tests cover the customer's email, duplicate notification prevention, and email failure handling.
- Actual email delivery through an external provider has not yet been tested; the current implementation uses a local console mailer.


### Environment Variables

| Variable | Description |
|---|---|
| `RESEND_API_KEY` | Resend API key |
| `EMAIL_FROM` | Sender email address |

### Email Provider
- Resend

### Email Type
- Transactional email — triggered by order creation.

### Testing
- Project build verified successfully.
- Live email delivery is not yet tested because Resend API credentials have not been configured.
