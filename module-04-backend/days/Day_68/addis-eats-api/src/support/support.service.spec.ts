
import { describe, expect, it, vi } from 'vitest';
import { SupportService } from './support.service.js';

describe('SupportService fallback validation', () => {
  async function waitForCompletion(
    record: ReturnType<SupportService['createMessage']>,
  ) {
    for (let i = 0; i < 50; i++) {
      if (record.status === 'COMPLETED') return;
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    throw new Error('Classification did not complete');
  }

  it('uses fallback for a non-JSON AI response', async () => {
    const ai = {
      classify: vi.fn().mockResolvedValue({
        content: 'This is not JSON',
        inputTokens: 10,
        outputTokens: 5,
      }),
    };

    const service = new SupportService(ai);
    const record = service.createMessage('My order is missing');

    await waitForCompletion(record);

    expect(record.category).toBe('OTHER');
    expect(record.urgency).toBe('LOW');
    expect(record.status).toBe('COMPLETED');
  });

  it('uses fallback for an invented category', async () => {
    const ai = {
      classify: vi.fn().mockResolvedValue({
        content: JSON.stringify({
          category: 'REFUND',
          urgency: 'HIGH',
        }),
        inputTokens: 10,
        outputTokens: 5,
      }),
    };

    const service = new SupportService(ai);
    const record = service.createMessage('I need help');

    await waitForCompletion(record);

    expect(record.category).toBe('OTHER');
    expect(record.urgency).toBe('LOW');
    expect(record.status).toBe('COMPLETED');
  });
});
