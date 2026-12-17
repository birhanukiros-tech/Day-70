
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BullModule, getQueueToken } from '@nestjs/bullmq';
import { isTestEnvironment } from '../config/env.validation.js';
import { SupportController } from './support.controller.js';
import { SupportService } from './support.service.js';
import { SupportProcessor } from './support.processor.js';
import { AI_SERVICE } from './ai/ai-service.interface.js';
import type { AiService } from './ai/ai-service.interface.js';
import { FakeAiService } from './ai/fake-ai.service.js';
import { ProviderAiService } from './ai/provider-ai.service.js';


@Module({
  imports: [
    ...(!isTestEnvironment
      ? [BullModule.registerQueue({ name: 'support-triage' })]
      : []),
  ],
  controllers: [SupportController],
  providers: [
    SupportService,
    ...(!isTestEnvironment
      ? [SupportProcessor]
      : [
          {
            provide: getQueueToken('support-triage'),
            useValue: { add: async () => ({ id: 'test-job' }) },
          },
        ]),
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
