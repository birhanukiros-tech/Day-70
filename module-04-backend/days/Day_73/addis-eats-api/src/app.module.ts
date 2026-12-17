import { Module, ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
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
import {
  envValidationSchema,
  isTestEnvironment,
} from './config/env.validation.js';

import { OrphanSweepScheduler } from './scheduler/orphan-sweep.scheduler.js';
import { OrphanSweepProcessor } from './scheduler/orphan-sweep.processor.js';

import { JwtAuthGuard } from './common/guards/jwt-auth.guard.js';
import { RolesGuard } from './common/guards/roles.guard.js';
import { TimeoutInterceptor } from './common/interceptors/timeout.interceptor.js';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor.js';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),

   EventEmitterModule.forRoot(),

...(!isTestEnvironment
  ? [
      ScheduleModule.forRoot(),

      BullModule.forRootAsync({
        inject: [ConfigService],
        useFactory: (config: ConfigService) => ({
          connection: {
            host: config.get<string>('REDIS_HOST'),
            port: config.get<number>('REDIS_PORT'),
          },
        }),
      }),

      BullModule.registerQueue({
        name: 'orphan-sweep',
      }),
    ]
  : []),

    StorageModule,

    ServeStaticModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          rootPath: resolve(
            process.cwd(),
            config.get<string>('UPLOAD_DIR', 'uploads'),
          ),
          serveRoot: '/static',
        },
      ],
    }),

    ThrottlerModule.forRoot([
  { name: 'default', ttl: 60_000, limit: isTestEnvironment ? 1000 : 300 },
  { name: 'strict', ttl: 900_000, limit: isTestEnvironment ? 1000 : 5 },
]),

    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        pinoHttp: {
          level: config.get<string>('LOG_LEVEL', 'info'),
          transport:
            config.get<string>('NODE_ENV') !== 'production'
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
   ...(!isTestEnvironment
  ? [OrphanSweepScheduler, OrphanSweepProcessor]
  : []),
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: TimeoutInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        stopAtFirstError: false,
        transformOptions: { enableImplicitConversion: false },
      }),
    },
  ],
})
export class AppModule {}


