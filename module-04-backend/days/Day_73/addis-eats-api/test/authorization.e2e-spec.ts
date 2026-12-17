
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, VersioningType } from '@nestjs/common';
import { getQueueToken } from '@nestjs/bullmq';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { OrphanSweepScheduler } from '../src/scheduler/orphan-sweep.scheduler.js';
import { OrphanSweepProcessor } from '../src/scheduler/orphan-sweep.processor.js';
import { ThrottlerGuard } from '@nestjs/throttler';

describe('Authorization (e2e)', () => {
  let app: INestApplication;
  let server: App;
  let restaurantToken: string;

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
  }, 30000);

  afterAll(async () => {
    if (app) await app.close();
  }, 30000);

  async function login(email: string): Promise<string> {
    const response = await request(server)
      .post('/api/v1/auth/login')
      .send({
        email,
        password: 'Password123!',
      })
      .expect(201);

    return response.body.accessToken;
  }

  describe('GET /api/v1/restaurants/1/orders', () => {
    it('should reject unauthenticated access', async () => {
      await request(server)
        .get('/api/v1/restaurants/1/orders')
        .expect(401);
    });

    it('should reject customer access', async () => {
      const token = await login('customer@addiseats.com');

      await request(server)
        .get('/api/v1/restaurants/1/orders')
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
    });

    it('should reject courier access', async () => {
      const token = await login('courier@addiseats.com');

      await request(server)
        .get('/api/v1/restaurants/1/orders')
        .set('Authorization', `Bearer ${token}`)
        .expect(403);
    });

    it('should allow the restaurant owner', async () => {
      restaurantToken = await login('restaurant@addiseats.com');

      await request(server)
        .get('/api/v1/restaurants/1/orders')
        .set('Authorization', `Bearer ${restaurantToken}`)
        .expect(200);
    });

    it('should allow staff access', async () => {
      const token = await login('staff@addiseats.com');

      await request(server)
        .get('/api/v1/restaurants/1/orders')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
    });

    it('should reject a restaurant accessing another restaurant', async () => {
      await request(server)
        .get('/api/v1/restaurants/2/orders')
        .set('Authorization', `Bearer ${restaurantToken}`)
        .expect(403);
    });
  });
});
