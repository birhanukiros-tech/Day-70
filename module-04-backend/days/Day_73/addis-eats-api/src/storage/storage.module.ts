import { Global, Module } from '@nestjs/common';
import { RestaurantPolicy } from '../common/policies/restaurant.policy.js';
import { STORAGE } from './storage.constants.js';
import { LocalStorageService } from './local-storage.service.js';
import { ImageProcessingService } from './image-processing/image-processing.service.js';
import { ImageValidationService } from './image-validation/image-validation.service.js';
import { ImageUploadService } from './image-upload/image-upload.service.js';
import { ImageUploadController } from './image-upload/image-upload.controller.js';

import { RestaurantsModule } from '../restaurants/restaurants.module.js';
import { DishesModule } from '../dishes/dishes.module.js';

@Global()
@Module({
  imports: [RestaurantsModule, DishesModule],
  controllers: [ImageUploadController],
  providers: [
    { provide: STORAGE, useClass: LocalStorageService },
    ImageProcessingService,
    ImageValidationService,
    ImageUploadService,
    RestaurantPolicy,
  ],
  exports: [STORAGE, ImageProcessingService, ImageUploadService],
})
export class StorageModule {}