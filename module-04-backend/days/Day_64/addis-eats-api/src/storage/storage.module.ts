import { Global, Module } from '@nestjs/common';

import { STORAGE } from './storage.constants.js';
import { LocalStorageService } from './local-storage.service.js';

@Global()
@Module({
  providers: [
    {
      provide: STORAGE,
      useClass: LocalStorageService,
    },
  ],
  exports: [STORAGE],
})
export class StorageModule {}