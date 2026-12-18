
import { Logger } from '@nestjs/common';
import {
  OnWorkerEvent,
  Processor,
  WorkerHost,
} from '@nestjs/bullmq';
import type { Job } from 'bullmq';

import { SupportService } from './support.service.js';

type SupportTriageJob = {
  id: string;
  message: string;
};

@Processor('support-triage')
export class SupportProcessor extends WorkerHost {
  private readonly logger = new Logger(SupportProcessor.name);

  constructor(
    private readonly supportService: SupportService,
  ) {
    super();
  }

  async process(job: Job<SupportTriageJob>): Promise<void> {
    const { id, message } = job.data;

    this.logger.log(`Processing support triage job: ${id}`);

    await this.supportService.classifyMessage(id, message);
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job): void {
    this.logger.log(`Job ${job.id} completed: ${job.name}`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job | undefined, error: Error): void {
    this.logger.error(
      `Job ${job?.id ?? 'unknown'} failed: ${error.message}`,
    );
  }
}
