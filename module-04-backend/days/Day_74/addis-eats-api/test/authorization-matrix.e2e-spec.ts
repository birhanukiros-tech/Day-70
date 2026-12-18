import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  VersioningType,
} from '@nestjs/common';
import { getQueueToken } from '@nestjs/bullmq';
import { ThrottlerGuard } from '@nestjs/throttler';
import request from 'supertest';
import type { App } from 'supertest/types.js';

import {
  beforeAll,
  afterAll,
  describe,
  expect,
  it,
} from 'vitest';

import { AppModule } from '../src/app.module.js';
import { OrphanSweepScheduler } from '../src/scheduler/orphan-sweep.scheduler.js';
import { OrphanSweepProcessor } from '../src/scheduler/orphan-sweep.processor.js';

type Role = 'customer' | 'courier' | 'restaurant' | 'staff';

interface Account {
  role: Role;
  email: string;
  accessToken: string;
  refreshToken: string;
}

interface MatrixCase {
  route: string;
  expected: Record<Role, number>;
  run: (account: Account) => Promise<{ status: number }>;
}

const API = '/api/v1';

const ROLE_FIXTURES = [
  { role: 'customer', email: 'customer@addiseats.com' },
  { role: 'courier', email: 'courier@addiseats.com' },
  { role: 'restaurant', email: 'restaurant@addiseats.com' },
  { role: 'staff', email: 'staff@addiseats.com' },
] as const;

const ROLES: Role[] = [
  'customer',
  'courier',
  'restaurant',
  'staff',
];

const all200: Record<Role, number> = {
  customer: 200,
  courier: 200,
  restaurant: 200,
  staff: 200,
};

const all201: Record<Role, number> = {
  customer: 201,
  courier: 201,
  restaurant: 201,
  staff: 201,
};

function statuses(
  customer: number,
  courier: number,
  restaurant: number,
  staff: number,
): Record<Role, number> {
  return { customer, courier, restaurant, staff };
}

const TEST_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAIAAAACUFjqAAAAFUlEQVR4nGP8//8/A27AhEduBEsDAKXjAxF9kqZqAAAAAElFTkSuQmCC',
  'base64',
);

describe('Day73 authorization matrix — 28 routes × 4 roles', () => {
  let app: INestApplication;
  let server: App;

  const accounts = new Map<Role, Account>();
  let supportMessageId = '';

  const tokenHeader = (account: Account) => ({
    Authorization: `Bearer ${account.accessToken}`,
  });

  beforeAll(async () => {
    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      })
        .overrideProvider(OrphanSweepScheduler)
        .useValue({})
        .overrideProvider(OrphanSweepProcessor)
        .useValue({})
        .overrideProvider(getQueueToken('orphan-sweep'))
        .useValue({})
        .overrideProvider(ThrottlerGuard)
        .useValue({ canActivate: () => true })
        .compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api');
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
    });

    app.useLogger(false);
    await app.init();

    server = app.getHttpServer() as App;

    // Login with the four existing seeded test accounts.
    for (const fixture of ROLE_FIXTURES) {
      const response = await request(server)
        .post(`${API}/auth/login`)
        .send({
          email: fixture.email,
          password: 'Password123!',
        })
        .expect(201);

      accounts.set(fixture.role, {
        role: fixture.role,
        email: fixture.email,
        accessToken: response.body.accessToken,
        refreshToken: response.body.refreshToken,
      });
    }

    // Create one support-message fixture for the GET route.
    const supportResponse = await request(server)
      .post(`${API}/support-messages`)
      .send({
        message: 'Day73 authorization matrix fixture',
      })
      .expect(201);

    supportMessageId = supportResponse.body.id;
  }, 30000);

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  }, 30000);

  const matrix: MatrixCase[] = [
    // APP CONTROLLER — 4 routes

    {
      route: 'GET /',
      expected: all200,
      run: async (a) =>
        await request(server)
          .get(`${API}/`)
          .set(tokenHeader(a)),
    },
    {
      route: 'GET /delay',
      expected: statuses(408, 408, 408, 408),
      run: async (a) =>
        await request(server)
          .get(`${API}/delay`)
          .set(tokenHeader(a)),
    },
    {
      route: 'GET /cpu/blocking',
      expected: all200,
      run: async (a) =>
        await request(server)
          .get(`${API}/cpu/blocking`)
          .set(tokenHeader(a)),
    },
    {
      route: 'GET /cpu/worker',
      expected: all200,
      run: async (a) =>
        await request(server)
          .get(`${API}/cpu/worker`)
          .set(tokenHeader(a)),
    },

    // AUTH CONTROLLER — 5 routes

    {
      route: 'POST /auth/register',
      expected: all201,
      run: async (a) =>
        await request(server)
          .post(`${API}/auth/register`)
          .send({
            email: `day73-${a.role}@example.et`,
            password: 'MatrixPass123!',
          }),
    },
   {
  route: 'POST /auth/login',
  expected: statuses(201, 429, 429, 429),
  run: async (a) => {
    const response = await request(server)
      .post(`${API}/auth/login`)
      .send({
        email: a.email,
        password: 'Password123!',
      });

    if (response.status === 201) {
      a.accessToken = response.body.accessToken;
      a.refreshToken = response.body.refreshToken;
    }

    return response;
  },
},
    {
      route: 'POST /auth/refresh',
      expected: all201,
      run: async (a) =>
        await request(server)
          .post(`${API}/auth/refresh`)
          .send({ refreshToken: a.refreshToken }),
    },
    {
      route: 'GET /auth/me',
      expected: all200,
      run: async (a) =>
        await request(server)
          .get(`${API}/auth/me`)
          .set(tokenHeader(a)),
    },
    {
      route: 'POST /auth/logout',
      expected: all201,
      run: async (a) =>
        await request(server)
          .post(`${API}/auth/logout`)
          .set(tokenHeader(a)),
    },

    // DISH CONTROLLER — 4 routes

    {
      route: 'GET /dishes',
      expected: all200,
      run: async (a) =>
        await request(server)
          .get(`${API}/dishes`)
          .set(tokenHeader(a)),
    },
    {
      route: 'GET /dishes/1',
      expected: all200,
      run: async (a) =>
        await request(server)
          .get(`${API}/dishes/1`)
          .set(tokenHeader(a)),
    },
    {
      route: 'POST /dishes',
      expected: statuses(403, 403, 201, 201),
      run: async (a) =>
        await request(server)
          .post(`${API}/dishes`)
          .set(tokenHeader(a))
          .send({
            name: `Matrix Dish ${a.role}`,
            priceSantim: 20000,
            restaurantId: a.role === 'restaurant' ? 1 : 2,
          }),
    },
    {
      route: 'PATCH /dishes/1',
      expected: statuses(404, 404, 200, 200),
      run: async (a) =>
        await request(server)
          .patch(`${API}/dishes/1`)
          .set(tokenHeader(a))
          .send({
            name: `Matrix Updated Dish ${a.role}`,
            priceSantim: 35500,
          }),
    },

    // RESTAURANT DISHES CONTROLLER — 1 route

    {
      route: 'GET /restaurants/1/dishes',
      expected: all200,
      run: async (a) =>
        await request(server)
          .get(`${API}/restaurants/1/dishes`)
          .set(tokenHeader(a)),
    },

    // ORDERS CONTROLLER — 6 routes

    {
      route: 'GET /orders',
      expected: all200,
      run: async (a) =>
        await request(server)
          .get(`${API}/orders`)
          .set(tokenHeader(a)),
    },
    {
      route: 'GET /orders/:id',
      expected: all200,
      run: async (a) => {
        const id = a.role === 'courier' ? 2 : 1;

        return await request(server)
          .get(`${API}/orders/${id}`)
          .set(tokenHeader(a));
      },
    },
    {
      route: 'POST /orders',
      expected: statuses(201, 403, 403, 403),
      run: async (a) =>
        await request(server)
          .post(`${API}/orders`)
          .set(tokenHeader(a))
          .send({
            customerName: 'Matrix Customer',
            area: 'Bole',
            restaurantId: 1,
            dishIds: [1],
            teleBirrPhone: '0912345678',
          }),
    },
    {
      route: 'PATCH /orders/:id/cancel',
      expected: statuses(200, 404, 404, 200),
      run: async (a) => {
        const id = a.role === 'staff' ? 5 : 1;

        return await request(server)
          .patch(`${API}/orders/${id}/cancel`)
          .set(tokenHeader(a));
      },
    },
    {
      route: 'PATCH /orders/:id/status',
      expected: statuses(404, 200, 404, 200),
      run: async (a) => {
        const status =
          a.role === 'staff' ? 'on_the_way' : 'ready';

        return await request(server)
          .patch(`${API}/orders/2/status`)
          .set(tokenHeader(a))
          .send({ status });
      },
    },
    {
      route: 'DELETE /orders/:id',
      expected: statuses(403, 403, 403, 204),
      run: async (a) =>
        await request(server)
          .delete(`${API}/orders/12`)
          .set(tokenHeader(a)),
    },

    // RESTAURANT ORDERS CONTROLLER — 1 route

    {
      route: 'GET /restaurants/1/orders',
      expected: statuses(403, 403, 200, 200),
      run: async (a) =>
        await request(server)
          .get(`${API}/restaurants/1/orders`)
          .set(tokenHeader(a)),
    },

    // RESTAURANTS CONTROLLER — 3 routes

    {
      route: 'GET /restaurants',
      expected: all200,
      run: async (a) =>
        await request(server)
          .get(`${API}/restaurants`)
          .set(tokenHeader(a)),
    },
    {
      route: 'GET /restaurants/1',
      expected: all200,
      run: async (a) =>
        await request(server)
          .get(`${API}/restaurants/1`)
          .set(tokenHeader(a)),
    },
    {
      route: 'POST /restaurants',
      expected: statuses(403, 403, 403, 201),
      run: async (a) =>
        await request(server)
          .post(`${API}/restaurants`)
          .set(tokenHeader(a))
          .send({
            name: 'Matrix Test Restaurant',
            area: 'Bole',
            isOpen: true,
          }),
    },

    // IMAGE UPLOAD CONTROLLER — 2 routes

    {
      route: 'POST /restaurants/:id/image',
      expected: statuses(403, 403, 201, 201),
      run: async (a) => {
        const id = a.role === 'staff' ? 2 : 1;

        return await request(server)
          .post(`${API}/restaurants/${id}/image`)
          .set(tokenHeader(a))
          .attach('file', TEST_PNG, {
            filename: 'matrix.png',
            contentType: 'image/png',
          });
      },
    },
    {
      route: 'POST /dishes/:id/image',
      expected: statuses(403, 403, 201, 201),
      run: async (a) => {
        const id = a.role === 'staff' ? 3 : 1;

        return await request(server)
          .post(`${API}/dishes/${id}/image`)
          .set(tokenHeader(a))
          .attach('file', TEST_PNG, {
            filename: 'matrix.png',
            contentType: 'image/png',
          });
      },
    },

    // SUPPORT CONTROLLER — 2 routes

    {
      route: 'POST /support-messages',
      expected: all201,
      run: async (a) =>
        await request(server)
          .post(`${API}/support-messages`)
          .set(tokenHeader(a))
          .send({
            message: `Authorization matrix test from ${a.role}`,
          }),
    },
    {
      route: 'GET /support-messages/:id',
      expected: statuses(403, 403, 403, 200),
      run: async (a) =>
        await request(server)
          .get(`${API}/support-messages/${supportMessageId}`)
          .set(tokenHeader(a)),
    },
  ];

  if (matrix.length !== 28) {
    throw new Error(
      `Authorization matrix must contain 28 routes; found ${matrix.length}`,
    );
  }

  for (const route of matrix) {
    for (const role of ROLES) {
     it.sequential(
        `${route.route} — ${role}`,
        async () => {
          const account = accounts.get(role);

          if (!account) {
            throw new Error(`Missing ${role} test account`);
          }

          const response = await route.run(account);

          expect(
            response.status,
            `${route.route} as ${role}`,
          ).toBe(route.expected[role]);
        },
        30000,
      );
    }
  }
});