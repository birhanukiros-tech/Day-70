import { Global, Module } from '@nestjs/common';

import { STORAGE } from './storage.constants.js';
import { LocalStorageService } from './local-storage.service.js';
import { ImageProcessingService } from './image-processing/image-processing.service.js';
import { ImageValidationService } from './image-validation/image-validation.service.js';
import { ImageUploadService } from './image-upload/image-upload.service.js';
import { ImageUploadController } from './image-upload/image-upload.controller.js';


@Global()
@Module({
  providers: [
    {
      provide: STORAGE,
      useClass: LocalStorageService,
    },
    ImageProcessingService,
    ImageValidationService,
    ImageUploadService,
  ],
  exports: [STORAGE,  ImageProcessingService, ImageUploadService],
  controllers: [ImageUploadController],
})
export class StorageModule {}