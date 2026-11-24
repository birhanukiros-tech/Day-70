
import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { LoggerModule } from 'nestjs-pino';
import { randomUUID } from 'node:crypto';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { OrdersModule } from './orders/orders.module.js';
import { RestaurantsModule } from './restaurants/restaurants.module.js';
import { DishesModule } from './dishes/dishes.module.js';
import { PaymentsModule } from './payments/payments.module.js';

import { ApiKeyGuard } from './common/guards/api-key.guard.js';
import { RolesGuard } from './common/guards/roles.guard.js';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor.js';

@Module({
  imports: [
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? 'info',

        transport:
          process.env.NODE_ENV !== 'production'
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  singleLine: true,
                  translateTime: 'SYS:standard',
                },
              }
            : undefined,

        genReqId: (req, res) => {
          const existingId = req.headers['x-request-id'];

          const requestId =
            (Array.isArray(existingId)
              ? existingId[0]
              : existingId
            )?.trim() || randomUUID();

          res.setHeader('x-request-id', requestId);

          return requestId;
        },

        redact: {
          paths: [
            'req.headers.authorization',
            'req.headers.x-api-key',
            'req.body.teleBirrPhone',
            'req.body.phone',
            'req.body.phoneNumber',
            'req.body.mobile',
            'req.body.mobileNumber',
            '*.teleBirrPhone',
            '*.phone',
            '*.phoneNumber',
            '*.mobile',
            '*.mobileNumber',
          ],
          censor: '[REDACTED]',
        },
      },
    }),

    OrdersModule,
    RestaurantsModule,
    DishesModule,
    PaymentsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ApiKeyGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: TimeoutInterceptor,
    },
  ],
})
export class AppModule {}
