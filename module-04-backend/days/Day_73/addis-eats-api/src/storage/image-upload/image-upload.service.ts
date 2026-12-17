
import {
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';

import { STORAGE } from '../storage.constants.js';
import { ImageProcessingService } from '../image-processing/image-processing.service.js';
import { ImageValidationService } from '../image-validation/image-validation.service.js';
import type { StorageService } from '../storage.interface.js';

import type { RestaurantRepository } from '../../restaurants/restaurant.repository.js';
import type { DishRepository } from '../../dishes/dish.repository.js';

import {
  RestaurantPolicy,
  type RestaurantUser,
} from '../../common/policies/restaurant.policy.js';

@Injectable()
export class ImageUploadService {
  constructor(
    @Inject(STORAGE)
    private readonly storage: StorageService,
    private readonly imageProcessing: ImageProcessingService,
    private readonly imageValidation: ImageValidationService,
    @Inject('RESTAURANT_REPOSITORY')
    private readonly restaurantRepository: RestaurantRepository,
    @Inject('DISH_REPOSITORY')
    private readonly dishRepository: DishRepository,
    private readonly restaurantPolicy: RestaurantPolicy,
  ) {}

  async uploadRestaurantImage(
    id: number,
    buffer: Buffer,
    user: RestaurantUser,
  ) {
    const restaurant = this.restaurantRepository.byId(id);

    if (!restaurant) {
      throw new NotFoundException(`Restaurant ${id} not found`);
    }

    if (!this.restaurantPolicy.canManage(user, { id: restaurant.id })) {
      throw new NotFoundException(`Restaurant ${id} not found`);
    }

    const image = await this.saveImage(buffer, `restaurants/${id}`);

    const oldImageKey = restaurant.imageKey;
    const oldThumbnailKey = restaurant.thumbnailKey;

    try {
      restaurant.imageKey = image.imageKey;
      restaurant.thumbnailKey = image.thumbnailKey;
    } catch (error) {
      await this.deleteImage(image);
      throw error;
    }

    await this.deleteOldImages(oldImageKey, oldThumbnailKey);

    return {
      id: restaurant.id,
      imageKey: restaurant.imageKey,
      thumbnailKey: restaurant.thumbnailKey,
    };
  }

  async uploadDishImage(
    id: number,
    buffer: Buffer,
    user: RestaurantUser,
  ) {
    const dish = this.dishRepository.byId(id);

    if (!dish) {
      throw new NotFoundException(`Dish ${id} not found`);
    }

    if (!this.restaurantPolicy.canManage(user, { id: dish.restaurantId })) {
      throw new NotFoundException(`Dish ${id} not found`);
    }

    const image = await this.saveImage(buffer, `dishes/${id}`);

    const oldImageKey = dish.imageKey;
    const oldThumbnailKey = dish.thumbnailKey;

    try {
      dish.imageKey = image.imageKey;
      dish.thumbnailKey = image.thumbnailKey;
    } catch (error) {
      await this.deleteImage(image);
      throw error;
    }

    await this.deleteOldImages(oldImageKey, oldThumbnailKey);

    return {
      id: dish.id,
      imageKey: dish.imageKey,
      thumbnailKey: dish.thumbnailKey,
    };
  }

  private async saveImage(
    buffer: Buffer,
    folder: string,
  ): Promise<{ imageKey: string; thumbnailKey: string }> {
    await this.imageValidation.validateImage(buffer);

    const processed = await this.imageProcessing.processImage(buffer);
    const id = randomUUID();

    const imageKey = `${folder}/${id}.webp`;
    const thumbnailKey = `${folder}/thumbnails/${id}.webp`;

    let mainSaved = false;

    try {
      await this.storage.put(imageKey, processed.main, 'image/webp');
      mainSaved = true;

      await this.storage.put(
        thumbnailKey,
        processed.thumbnail,
        'image/webp',
      );

      return { imageKey, thumbnailKey };
    } catch (error) {
      if (mainSaved) {
        await this.storage.delete(imageKey).catch(() => undefined);
      }

      throw error;
    }
  }

  private async deleteImage(image: {
    imageKey: string;
    thumbnailKey: string;
  }): Promise<void> {
    await Promise.all([
      this.storage.delete(image.imageKey).catch(() => undefined),
      this.storage.delete(image.thumbnailKey).catch(() => undefined),
    ]);
  }

  private async deleteOldImages(
    imageKey?: string,
    thumbnailKey?: string,
  ): Promise<void> {
    const keys = [imageKey, thumbnailKey].filter(
      (key): key is string => Boolean(key),
    );

    await Promise.all(
      keys.map((key) => this.storage.delete(key).catch(() => undefined)),
    );
  }
}
