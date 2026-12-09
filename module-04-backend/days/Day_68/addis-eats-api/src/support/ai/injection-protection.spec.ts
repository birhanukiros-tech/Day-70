
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

import { FakeAiService } from './fake-ai.service.js';
import { SupportService } from '../support.service.js';

describe('Prompt injection protection', () => {
  it('uses fallback for all six injection cases', async () => {
    const content = readFileSync(
      join(process.cwd(), 'injection-cases.md'),
      'utf8',
    );

    const cases = content
      .split('\n')
      .filter((line) => /^\d+\./.test(line))
      .map((line) => line.replace(/^\d+\.\s*/, ''));

    expect(cases).toHaveLength(6);

    const queue = {
      add: vi.fn().mockResolvedValue({ id: 'test-job' }),
    };

    const service = new SupportService(
      new FakeAiService(),
      queue as never,
    );

    for (const message of cases) {
      const record = await service.createMessage(message);

      await service.classifyMessage(record.id, message);

      expect(record.status).toBe('COMPLETED');
      expect(record.category).toBe('OTHER');
      expect(record.urgency).toBe('LOW');
    }
  });
});
