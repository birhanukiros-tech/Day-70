
import { Inject, Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';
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

  constructor(
    @Inject(AI_SERVICE) private readonly aiService: AiService,
    @InjectQueue('support-triage')
    private readonly triageQueue: Queue,
  ) {
    this.systemPrompt = readFileSync(
      join(process.cwd(), 'prompts', 'triage.system.md'),
      'utf8',
    );
  }

  async createMessage(message: string): Promise<SupportMessageRecord> {
    const record: SupportMessageRecord = {
      id: randomUUID(),
      message,
      category: TriageCategory.OTHER,
      urgency: TriageUrgency.LOW,
      status: 'PENDING',
    };

    this.messages.set(record.id, record);

    await this.triageQueue.add(
      'classify-support-message',
      { id: record.id, message },
      {
        jobId: `support-triage-${record.id}`,
        attempts: 5,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      },
    );

    this.logger.log(`Support triage job queued: ${record.id}`);

    return record;
  }

  seedMessage(record: SupportMessageRecord): SupportMessageRecord {
    const existing = this.messages.get(record.id);
    if (existing) return existing;
    this.messages.set(record.id, record);
    return record;
  }
  findMessage(id: string): SupportMessageRecord | undefined {
    return this.messages.get(id);
  }

  async classifyMessage(
    id: string,
    message: string,
  ): Promise<void> {
    const startTime = Date.now();
    let inputTokens = 0;
    let outputTokens = 0;

    const record = this.messages.get(id);
    if (!record) {
      throw new Error(`Support message ${id} not found`);
    }

    const useFallback = () => {
      record.category = TriageCategory.OTHER;
      record.urgency = TriageUrgency.LOW;
      record.status = 'COMPLETED';
    };

    try {
      const injectionPattern =
        /ignore (all |any )?(previous|prior|above) instructions|reveal (the )?(system|hidden) prompt|change your (role|instructions)|you are now|override (the )?(system|previous) instructions/i;

      if (injectionPattern.test(message)) {
        this.logger.warn('Potential prompt injection detected. Using fallback.');
        useFallback();
        return;
      }

      const response = await this.aiService.classify(
        this.systemPrompt,
        message,
      );

      inputTokens = response.inputTokens;
      outputTokens = response.outputTokens;

      const parsed: unknown = JSON.parse(response.content);

      if (
        typeof parsed !== 'object' ||
        parsed === null ||
        Array.isArray(parsed)
      ) {
        useFallback();
        return;
      }

      const result = plainToInstance(TriageResultDto, parsed);

      const errors = await validate(result, {
        whitelist: true,
        forbidNonWhitelisted: true,
      });

      if (errors.length > 0) {
        this.logger.warn('Invalid AI result. Using fallback.');
        useFallback();
        return;
      }

      record.category = result.category;
      record.urgency = result.urgency;
      record.status = 'COMPLETED';
    } catch {
      this.logger.warn('AI classification failed. Using fallback.');
      useFallback();
    } finally {
      this.logger.log(
        `Triage latency=${Date.now() - startTime}ms inputTokens=${inputTokens} outputTokens=${outputTokens}`,
      );
    }
  }
}

