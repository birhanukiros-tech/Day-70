import { Global, Module } from '@nestjs/common';

import { STORAGE } from './storage.constants.js';
import { LocalStorageService } from './local-storage.service.js';
import { ImageProcessingService } from './image-processing/image-processing.service.js';

@Global()
@Module({
  providers: [
    {
      provide: STORAGE,
      useClass: LocalStorageService,
    },
    ImageProcessingService,
  ],
  exports: [STORAGE,  ImageProcessingService],
})
export class StorageModule {}