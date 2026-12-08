import { Module } from '@nestjs/common';

import { SupportController } from './support.controller.js';
import { SupportService } from './support.service.js';

import {
  AI_SERVICE,
} from './ai/ai-service.interface.js';

import type { AiService } from './ai/ai-service.interface.js';

import { FakeAiService } from './ai/fake-ai.service.js';
import { ProviderAiService } from './ai/provider-ai.service.js';

@Module({
  controllers: [SupportController],
  providers: [
    SupportService,
    {
      provide: AI_SERVICE,
      useFactory: (): AiService => {
        if (process.env.OPENAI_API_KEY) {
          return new ProviderAiService();
        }

        return new FakeAiService();
      },
    },
  ],
})
export class SupportModule {}