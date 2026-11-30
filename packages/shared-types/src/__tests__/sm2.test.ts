import { describe, it, expect } from 'vitest';
import { OfflineAdaptiveScheduler } from '../sm2';

describe('OfflineAdaptiveScheduler (Modified SM-2)', () => {
  it('schedules 1 day on first perfect response', () => {
    const now = 1_700_000_000_000;
    const result = OfflineAdaptiveScheduler.calculateNextReview(
      null,
      {
        childId: 'child-1',
        conceptKey: 'qubee_dh',
        languageCode: 'OM',
        isCorrect: true,
        score: 1.0,
        currentLessonType: 'TRACING',
        responseLatencyMs: 1200,
      },
      now,
    );

    expect(result.attemptsCount).toBe(1);
    expect(result.correctCount).toBe(1);
    expect(result.intervalMinutes).toBe(1440);
    expect(result.recommendedLessonType).toBe('TRACING');
    expect(result.nextReviewAtEpoch).toBe(now + 1440 * 60 * 1000);
  });

  it('re-queues within 10 minutes and rotates format on failure', () => {
    const now = 1_700_000_000_000;
    const result = OfflineAdaptiveScheduler.calculateNextReview(
      null,
      {
        childId: 'child-1',
        conceptKey: 'fidel_ha',
        languageCode: 'AM',
        isCorrect: false,
        score: 0.2,
        currentLessonType: 'TRACING',
      },
      now,
    );

    expect(result.intervalMinutes).toBe(10);
    expect(result.easinessFactor).toBeLessThan(2.5);
    expect(result.recommendedLessonType).not.toBe('TRACING');
  });

  it('re-queues within 10 minutes if latency exceeds 4000ms', () => {
    const now = 1_700_000_000_000;
    const result = OfflineAdaptiveScheduler.calculateNextReview(
      null,
      {
        childId: 'child-1',
        conceptKey: 'math_add_1',
        languageCode: 'EN',
        isCorrect: true,
        score: 1.0,
        currentLessonType: 'ARITHMETIC',
        responseLatencyMs: 5200,
      },
      now,
    );

    expect(result.intervalMinutes).toBe(10);
  });
});

