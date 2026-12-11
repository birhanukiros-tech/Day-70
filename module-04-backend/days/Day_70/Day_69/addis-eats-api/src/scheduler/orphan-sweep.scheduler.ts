
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';

@Injectable()
export class OrphanSweepScheduler {
  private readonly logger = new Logger(OrphanSweepScheduler.name);

  constructor(
    @InjectQueue('orphan-sweep')
    private readonly orphanQueue: Queue,
  ) {}

  @Cron(CronExpression.EVERY_WEEK, {
    timeZone: 'Africa/Addis_Ababa',
  })
  async scheduleOrphanSweep(): Promise<void> {
    const date = new Date().toISOString().slice(0, 10);

    await this.orphanQueue.add(
      'sweep-orphans',
      { scheduledDate: date },
      {
        jobId: `sweep-orphans-${date}`,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
      },
    );

    this.logger.log(`Orphan sweep scheduled for ${date}`);
  }
}
