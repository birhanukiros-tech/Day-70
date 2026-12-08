import {  Inject,Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { AI_SERVICE } from './ai/ai-service.interface.js';
import type { AiService } from './ai/ai-service.interface.js';
import {
  TriageCategory,
  TriageUrgency,
  TriageResultDto,
} from './dto/triage-result.dto.js';

export interface SupportMessageRecord {
  id: string;
  message: string;
  category: TriageCategory;
  urgency: TriageUrgency;
  status: 'PENDING' | 'COMPLETED';
}

@Injectable()
export class SupportService {
  private readonly logger = new Logger(SupportService.name);
  private readonly systemPrompt: string;

  private readonly messages = new Map<string, SupportMessageRecord>();

  constructor( @Inject(AI_SERVICE) private readonly aiService: AiService,) {
    this.systemPrompt = readFileSync(
      join(process.cwd(), 'prompts', 'triage.system.md'),
      'utf8',
    );
  }

  createMessage(message: string): SupportMessageRecord {
    const record: SupportMessageRecord = {
      id: randomUUID(),
      message,
      category: TriageCategory.OTHER,
      urgency: TriageUrgency.LOW,
      status: 'PENDING',
    };

    this.messages.set(record.id, record);

    setImmediate(() => {
      void this.classifyMessage(record.id, message);
    });

    return record;
  }

  findMessage(id: string): SupportMessageRecord | undefined {
    return this.messages.get(id);
  }

  private async classifyMessage(
    id: string,
    message: string,
  ): Promise<void> {
    const startTime = Date.now();
    let inputTokens = 0;
    let outputTokens = 0;

    try {
      const response = await this.aiService.classify(
        this.systemPrompt,
        message,
      );

      inputTokens = response.inputTokens;
      outputTokens = response.outputTokens;

      const parsed = JSON.parse(response.content);

      const result = plainToInstance(TriageResultDto, parsed);
      const errors = await validate(result);

      if (errors.length > 0) {
        this.logger.warn('Invalid AI triage result. Using fallback.');
        return;
      }

      const record = this.messages.get(id);

      if (!record) return;

      record.category = result.category;
      record.urgency = result.urgency;
      record.status = 'COMPLETED';
    } catch {
      this.logger.warn('AI triage failed. Using fallback.');
    } finally {
      this.logger.log(
        `Triage latency=${Date.now() - startTime}ms inputTokens=${inputTokens} outputTokens=${outputTokens}`,
      );
    }
  }
}