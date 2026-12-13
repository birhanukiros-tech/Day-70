import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';

import { SupportController } from './support.controller.js';
import { SupportService } from './support.service.js';
import { SupportProcessor } from './support.processor.js';
import { AI_SERVICE } from './ai/ai-service.interface.js';
import type { AiService } from './ai/ai-service.interface.js';
import { FakeAiService } from './ai/fake-ai.service.js';
import { ProviderAiService } from './ai/provider-ai.service.js';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'support-triage' }),
  ],
  controllers: [SupportController],
  providers: [
    SupportService,
    SupportProcessor,
    {
      provide: AI_SERVICE,
      inject: [ConfigService],
      useFactory: (config: ConfigService): AiService => {
        return config.get<string>('OPENAI_API_KEY')
          ? new ProviderAiService(config)
          : new FakeAiService();
      },
    },
  ],
})
export class SupportModule {}
