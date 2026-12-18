import { RestaurantPolicy } from '../common/policies/restaurant.policy.js';
import { Test, TestingModule } from '@nestjs/testing';
import { DishesController } from './dishes.controller.js';
import { DishesService } from './dishes.service.js';
import { DishPolicy } from '../common/policies/dish.policy.js';
import { DishPolicyGuard } from '../common/guards/dish-policy.guard.js';

describe('DishesController', () => {
  let controller: DishesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DishesController],
      providers: [
        {
          provide: DishesService,
          useValue: {
            findAll: vi.fn(),
            findOne: vi.fn(),
            findByRestaurant: vi.fn(),
            create: vi.fn(),
            update: vi.fn(),
          },
        },
        DishPolicy,
        RestaurantPolicy,
        {
          provide: DishPolicyGuard,
          useValue: { canActivate: vi.fn(() => true) },
        },
      ],
    }).compile();

    controller = module.get<DishesController>(DishesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
