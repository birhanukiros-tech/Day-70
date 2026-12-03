export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface MailerService {
  send(message: MailMessage): Promise<void>;
}

export const MAILER_SERVICE = 'MAILER_SERVICE';