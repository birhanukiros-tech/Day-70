
import { Logger } from '@nestjs/common';
import {
  Processor,
  WorkerHost,
  OnWorkerEvent,
} from '@nestjs/bullmq';
import type { Job } from 'bullmq';

type OrphanSweepJob = {
  scheduledDate: string;
};

@Processor('orphan-sweep')
export class OrphanSweepProcessor extends WorkerHost {
  private readonly logger = new Logger(OrphanSweepProcessor.name);

  async process(job: Job<OrphanSweepJob>): Promise<void> {
    this.logger.log(
      `Running orphan sweep for ${job.data.scheduledDate}`,
    );

    // Placeholder for the actual orphan cleanup operation.
    this.logger.log('Orphan sweep completed');
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job): void {
    this.logger.log(`Job ${job.id} completed`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job | undefined, error: Error): void {
    this.logger.error(
      `Job ${job?.id ?? 'unknown'} failed: ${error.message}`,
    );
  }
}
