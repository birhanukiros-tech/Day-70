import { Injectable, Logger } from '@nestjs/common';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';

import type { MailMessage, MailerService } from './mailer.service.js';

@Injectable()
export class ConsoleMailerService implements MailerService {
  private readonly logger = new Logger(ConsoleMailerService.name);

  async send(message: MailMessage): Promise<void> {
    const directory = join(process.cwd(), 'tmp', 'mail');

    await mkdir(directory, { recursive: true });

    const fileName = `${Date.now()}-${randomUUID()}`;
    const htmlPath = join(directory, `${fileName}.html`);
    const textPath = join(directory, `${fileName}.txt`);

    await Promise.all([
      writeFile(htmlPath, message.html, 'utf8'),
      writeFile(textPath, message.text, 'utf8'),
    ]);

    this.logger.log(
      `Email saved for ${this.maskEmail(message.to)}: ${htmlPath}`,
    );
  }

  private maskEmail(email: string): string {
    const [name, domain] = email.split('@');

    if (!name || !domain) {
      return '***';
    }

    const visible = name.length > 1 ? name[0] : '*';

    return `${visible}***@${domain}`;
  }
}