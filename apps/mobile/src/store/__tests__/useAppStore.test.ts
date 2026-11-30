import { describe, it, expect } from 'vitest';
import { useAppStore } from '../useAppStore';

describe('useAppStore (Offline-First & Outbox Sync)', () => {
  it('switches active trilingual language and records SM-2 attempts to syncOutbox', () => {
    const store = useAppStore.getState();
    store.setActiveLang('AM');
    expect(useAppStore.getState().activeLang).toBe('AM');

    const initialStars = useAppStore.getState().profiles[0].virtualStars;
    const mastery = store.recordAttempt({
      conceptKey: 'fidel_ha',
      lessonType: 'TRACING',
      isCorrect: true,
      score: 1.0,
      starsEarned: 5,
    });

    const updated = useAppStore.getState();
    expect(mastery.intervalMinutes).toBe(1440);
    expect(updated.profiles[0].virtualStars).toBe(initialStars + 5);
    expect(updated.syncOutbox.length).toBeGreaterThan(0);
    expect(updated.syncOutbox[updated.syncOutbox.length - 1].status).toBe('PENDING');
  });
});

