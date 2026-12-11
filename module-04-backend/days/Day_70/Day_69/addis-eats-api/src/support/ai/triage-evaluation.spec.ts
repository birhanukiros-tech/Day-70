
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FakeAiService } from './fake-ai.service.js';

interface TriageCase {
  message: string;
  category: string;
  urgency: string;
}

describe('Day 67 triage evaluation', () => {
  it('calculates accuracy across 20 test cases', async () => {
    const cases = JSON.parse(
      readFileSync(join(process.cwd(), 'triage.cases.json'), 'utf8'),
    ) as TriageCase[];

    const ai = new FakeAiService();
    let correct = 0;

    for (const testCase of cases) {
      const response = await ai.classify('', testCase.message);
      const result = JSON.parse(response.content) as TriageCase;

      if (
        result.category === testCase.category &&
        result.urgency === testCase.urgency
      ) {
        correct++;
      }
    }

    const score = (correct / cases.length) * 100;

    console.log(
      `Triage accuracy: ${correct}/${cases.length} (${score.toFixed(1)}%)`,
    );

    expect(cases).toHaveLength(20);
    expect(score).toBeGreaterThan(80);
  });
});
