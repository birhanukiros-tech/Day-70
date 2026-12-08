import type {
  AiService,
  AiClassificationResponse,
} from './ai-service.interface.js';

export class FakeAiService implements AiService {
  async classify(
    _systemPrompt: string,
    customerMessage: string,
  ): Promise<AiClassificationResponse> {
    const message = customerMessage.toLowerCase();

    let category = 'OTHER';

    if (/order|food|dish|meal/.test(message)) {
      category = 'ORDER';
    } else if (/delivery|driver|late|arriv/.test(message)) {
      category = 'DELIVERY';
    } else if (/payment|paid|refund|money|birr/.test(message)) {
      category = 'PAYMENT';
    } else if (/account|password|login|sign in/.test(message)) {
      category = 'ACCOUNT';
    }

    const urgency =
      /urgent|immediately|asap|emergency|critical/.test(message)
        ? 'HIGH'
        : 'LOW';

    return {
      content: JSON.stringify({ category, urgency }),
      inputTokens: Math.ceil(customerMessage.length / 4),
      outputTokens: 12,
    };
  }
}