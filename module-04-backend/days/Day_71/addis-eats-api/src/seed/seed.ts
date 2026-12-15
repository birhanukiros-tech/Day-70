import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import * as argon2 from 'argon2';

import { AppModule } from '../app.module.js';
import { UsersService, type Role } from '../users/users.service.js';
import { SupportService } from '../support/support.service.js';
import { TriageCategory, TriageUrgency } from '../support/dto/triage-result.dto.js';

import type { RestaurantRepository } from '../restaurants/restaurant.repository.js';
import type { DishRepository } from '../dishes/dish.repository.js';
import type { OrderRepository } from '../orders/order.repository.js';

import { SEED_RESTAURANTS } from '../restaurants/seed-restaurants.js';
import { SEED_DISHES } from '../dishes/seed-dishes.js';
import { seedOrders } from '../orders/seed-orders.js';

const logger = new Logger('Seed');

async function seed(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: false,
  });

  try {
    const users = app.get(UsersService, { strict: false });
    const restaurants = app.get<RestaurantRepository>(
      'RESTAURANT_REPOSITORY',
      { strict: false },
    );
    const dishes = app.get<DishRepository>(
      'DISH_REPOSITORY',
      { strict: false },
    );
    const orders = app.get<OrderRepository>(
      'ORDER_REPOSITORY',
      { strict: false },
    );
    const support = app.get(SupportService, { strict: false });

    const passwordHash = await argon2.hash('Password123!');
    const accounts: {
      email: string;
      roles: Role[];
      restaurantId?: number;
    }[] = [
      { email: 'almaz@example.et', roles: ['customer'] },
      { email: 'dawit@example.et', roles: ['customer'] },
      { email: 'kebede@example.et', roles: ['courier'] },
      { email: 'yod@example.et', roles: ['restaurant'], restaurantId: 5 },
      { email: 'staff@addiseats.et', roles: ['staff'] },
    ];

    for (const account of accounts) {
      if (!users.findByEmail(account.email)) {
        users.create({ ...account, passwordHash });
      }
    }

    for (const restaurant of SEED_RESTAURANTS) {
      if (!restaurants.byId(restaurant.id)) restaurants.create(restaurant);
    }

    for (const dish of SEED_DISHES) {
      if (!dishes.byId(dish.id)) dishes.create(dish);
    }

    for (const order of seedOrders) {
      if (!orders.byId(Number(order.id))) orders.create(order);
    }

    support.seedMessage({
      id: 'day70-seed-support-message',
      message: 'My food delivery has not arrived.',
      category: TriageCategory.OTHER,
      urgency: TriageUrgency.LOW,
      status: 'PENDING',
    });

    logger.log('Day 70 seed completed successfully.');
  } finally {
    await app.close();
  }
}

void seed().catch((error: unknown) => {
  logger.error('Seed failed', error);
  process.exitCode = 1;
});
