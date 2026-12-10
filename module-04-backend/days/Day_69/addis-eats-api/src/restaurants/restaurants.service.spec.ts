import { Test, TestingModule } from '@nestjs/testing';
import { RestaurantsService } from './restaurants.service.js';

describe('RestaurantsService', () => {
  let service: RestaurantsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RestaurantsService,
        {
          provide: 'RESTAURANT_REPOSITORY',
          useValue: {
            all: () => [],
            byId: () => undefined,
            create: (restaurant: unknown) => restaurant,
          },
        },
      ],
    }).compile();

    service = module.get<RestaurantsService>(RestaurantsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});