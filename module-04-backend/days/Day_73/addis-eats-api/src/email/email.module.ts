
import { Module } from '@nestjs/common';
import { BullModule, getQueueToken } from '@nestjs/bullmq';
import { isTestEnvironment } from '../config/env.validation.js';
import { UsersModule } from '../users/users.module.js';
import { RestaurantsModule } from '../restaurants/restaurants.module.js';

import { ConsoleMailerService } from './console-mailer.service.js';
import { MAILER_SERVICE } from './mailer.service.js';
import { NotificationsService } from './notifications.service.js';
import { NotificationsProcessor } from './notifications.processor.js';



@Module({
  imports: [
    ...(!isTestEnvironment
      ? [BullModule.registerQueue({ name: 'notifications' })]
      : []),
    UsersModule,
    RestaurantsModule,
  ],
  providers: [
    ConsoleMailerService,
    { provide: MAILER_SERVICE, useExisting: ConsoleMailerService },
    NotificationsService,
    ...(!isTestEnvironment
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
