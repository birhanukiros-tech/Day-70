import { Test, TestingModule } from '@nestjs/testing';
import { DishesController } from './dishes.controller.js';
import { DishesService } from './dishes.service.js';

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
          },
        },
      ],
    }).compile();

    controller = module.get<DishesController>(DishesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});