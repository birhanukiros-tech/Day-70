
import { describe, expect, it, vi } from 'vitest';
import { SupportService } from './support.service.js';

describe('SupportService fallback validation', () => {
  function createService(ai: { classify: ReturnType<typeof vi.fn> }) {
    const queue = {
      add: vi.fn().mockResolvedValue({ id: 'test-job' }),
    };

    // Cast the test mock to satisfy the AiService interface.
    const service = new SupportService(ai as never, queue as never);

    return { service, queue };
  }

  it('uses fallback for a non-JSON AI response', async () => {
    const ai = {
      classify: vi.fn().mockResolvedValue({
        content: 'This is not JSON',
        inputTokens: 10,
        outputTokens: 5,
      }),
    };

    const { service, queue } = createService(ai);
    const record = await service.createMessage('My order is missing');

    expect(queue.add).toHaveBeenCalledTimes(1);

    await service.classifyMessage(record.id, record.message);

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

    const { service } = createService(ai);
    const record = await service.createMessage('I need help');

    await service.classifyMessage(record.id, record.message);

    expect(record.category).toBe('OTHER');
    expect(record.urgency).toBe('LOW');
    expect(record.status).toBe('COMPLETED');
  });
});
