export interface AiClassificationResponse {
  content: string;
  inputTokens: number;
  outputTokens: number;
}

export interface AiService {
  classify(
    systemPrompt: string,
    customerMessage: string,
  ): Promise<AiClassificationResponse>;
}

export const AI_SERVICE = 'AI_SERVICE';