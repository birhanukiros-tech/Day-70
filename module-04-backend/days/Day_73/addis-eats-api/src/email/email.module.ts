
import { Module } from '@nestjs/common';
import { BullModule, getQueueToken } from '@nestjs/bullmq';

import { UsersModule } from '../users/users.module.js';
import { RestaurantsModule } from '../restaurants/restaurants.module.js';

import { ConsoleMailerService } from './console-mailer.service.js';
import { MAILER_SERVICE } from './mailer.service.js';
import { NotificationsService } from './notifications.service.js';
import { NotificationsProcessor } from './notifications.processor.js';

const isTest = process.env.NODE_ENV === 'test';

@Module({
  imports: [
    ...(!isTest
      ? [BullModule.registerQueue({ name: 'notifications' })]
      : []),
    UsersModule,
    RestaurantsModule,
  ],
  providers: [
    ConsoleMailerService,
    { provide: MAILER_SERVICE, useExisting: ConsoleMailerService },
    NotificationsService,
    ...(!isTest
      ? [NotificationsProcessor]
      : [
          {
            provide: getQueueToken('notifications'),
            useValue: { add: async () => ({ id: 'test-job' }) },
          },
        ]),
  ],
  exports: [NotificationsService],
})
export class EmailModule {}
