import { Module, forwardRef } from '@nestjs/common';

import { UsersModule } from '../users/users.module.js';
import { RestaurantsModule } from '../restaurants/restaurants.module.js';

import { ConsoleMailerService } from './console-mailer.service.js';
import { MAILER_SERVICE } from './mailer.service.js';
import { NotificationsService } from './notifications.service.js';

@Module({
  imports: [
    UsersModule,
    forwardRef(() => RestaurantsModule),
  ],
  providers: [
    ConsoleMailerService,
    {
      provide: MAILER_SERVICE,
      useExisting: ConsoleMailerService,
    },
    NotificationsService,
  ],
  exports: [NotificationsService],
})
export class EmailModule {}