## Day 65 — Transactional Email Notifications

### Features
- Integrated Resend email provider.
- Email service for transactional order confirmation emails.
- Sends order confirmation after customer order creation.
- Uses environment variables for email configuration.
- Gracefully skips email sending when the Resend API key is not configured.
- Logs email sending and failure information.

### Email Flow
1. Customer creates an order.
2. NestJS creates and stores the order.
3. OrdersController triggers EmailService.
4. EmailService sends an order confirmation through Resend when configured.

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
