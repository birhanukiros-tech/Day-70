import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  async sendOrderConfirmation(
    to: string,
    orderId: number | string,
  ): Promise<void> {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      this.logger.warn(
        `Email skipped: no Resend API key configured for order ${orderId}`,
      );
      return;
    }

    const resend = new Resend(apiKey);

    try {
      await resend.emails.send({
        from: process.env.EMAIL_FROM ?? 'Addis Eats <onboarding@resend.dev>',
        to,
        subject: `Order #${orderId} confirmed - Addis Eats`,
        html: `
          <h1>Thank you for your order!</h1>
          <p>Your Addis Eats order #${orderId} has been received.</p>
        `,
      });

      this.logger.log(`Confirmation email sent for order ${orderId}`);
    } catch (error) {
      this.logger.error(`Failed to send email for order ${orderId}`, error);
    }
  }
}