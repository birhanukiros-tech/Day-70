
import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { randomUUID } from 'node:crypto';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bullmq';
import { ServeStaticModule } from '@nestjs/serve-static';
import { resolve } from 'node:path';
import { EventEmitterModule } from '@nestjs/event-emitter';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { RestaurantsModule } from './restaurants/restaurants.module.js';
import { DishesModule } from './dishes/dishes.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { StorageModule } from './storage/storage.module.js';
import { EmailModule } from './email/email.module.js';
import { SupportModule } from './support/support.module.js';

import { OrphanSweepScheduler } from './scheduler/orphan-sweep.scheduler.js';
import { OrphanSweepProcessor } from './scheduler/orphan-sweep.processor.js';

import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js';
import { RolesGuard } from './common/guards/roles.guard.js';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),

    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST ?? '127.0.0.1',
        port: Number(process.env.REDIS_PORT ?? 6379),
      },
    }),

    BullModule.registerQueue({
      name: 'orphan-sweep',
    }),

    StorageModule,

    ServeStaticModule.forRoot({
      rootPath: resolve(process.cwd(), process.env.UPLOAD_DIR ?? 'uploads'),
      serveRoot: '/static',
    }),

    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60_000,
        limit: 300,
      },
      {
        name: 'strict',
        ttl: 900_000,
        limit: 5,
      },
    ]),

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

    AuthModule,
    OrdersModule,
    RestaurantsModule,
    DishesModule,
    PaymentsModule,
    EmailModule,
    SupportModule,
  ],

  controllers: [AppController],

  providers: [
    AppService,
    OrphanSweepScheduler,
    OrphanSweepProcessor,

    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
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
