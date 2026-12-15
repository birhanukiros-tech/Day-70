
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

        if (/payment|paid|refund|money|birr|charged|ክፍያ|ተቆርጧል/.test(message)) {
      category = 'PAYMENT';
    } else if (/account|password|login|sign in/.test(message)) {
      category = 'ACCOUNT';
    } else if (/delivery|driver|late|arriv|delivered/.test(message)) {
      category = 'DELIVERY';
    } else if (/order|food|dish|meal|ትዕዛዝ|ትዕዛዜ|ምግብ|ምግቤ/.test(message)) {
      category = 'ORDER';
    }

    let urgency = 'LOW';

    if (
      /urgent|immediately|asap|emergency|critical|not arrived|twice|unpaid|አልደረሰም|ተቆርጧል/.test(
        message,
      )
    ) {
      urgency = 'HIGH';
    } else if (
      /wrong|cold|late|failed|cannot|crash|problem|issue|missing|ቀዝቅ/.test(
        message,
      )
    ) {
      urgency = 'MEDIUM';
    }

    return {
      content: JSON.stringify({ category, urgency }),
      inputTokens: Math.ceil(customerMessage.length / 4),
      outputTokens: 12,
    };
  }
}
