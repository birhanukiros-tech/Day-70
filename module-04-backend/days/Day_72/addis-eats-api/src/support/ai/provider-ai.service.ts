import { ConfigService } from '@nestjs/config';
import type {
  AiService,
  AiClassificationResponse,
} from './ai-service.interface.js';

export class ProviderAiService implements AiService {
  constructor(private readonly config: ConfigService) {}

  async classify(
    systemPrompt: string,
    customerMessage: string,
  ): Promise<AiClassificationResponse> {
    const apiKey = this.config.get<string>('OPENAI_API_KEY');

    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not configured');
    }

    const response = await fetch(
      'https://api.openai.com/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(5000),
        body: JSON.stringify({
          model: this.config.get<string>('OPENAI_MODEL', 'gpt-4o-mini'),
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: customerMessage },
          ],
          max_tokens: 100,
          temperature: 0,
        }),
      },
    );

    if (!response.ok) {
      throw new Error(`AI provider failed: ${response.status}`);
    }

    const data = await response.json();

    return {
      content: data.choices?.[0]?.message?.content ?? '',
      inputTokens: data.usage?.prompt_tokens ?? 0,
      outputTokens: data.usage?.completion_tokens ?? 0,
    };
  }
}
