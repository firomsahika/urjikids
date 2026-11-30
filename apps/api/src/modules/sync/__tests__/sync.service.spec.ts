import { describe, it, expect } from 'vitest';
import { SyncService } from '../sync.service';
import type { PrismaService } from '../../../prisma/prisma.service';

describe('SyncService Conflict Resolution', () => {
  const syncService = new SyncService({} as PrismaService);

  it('chooses CLIENT when no server record exists', () => {
    const decision = syncService.resolveMasteryConflict(null, {
      masteryScore: 0.75,
      updatedAt: new Date('2026-11-30T10:00:00Z'),
    });
    expect(decision.winner).toBe('CLIENT');
  });

  it('chooses SERVER when server masteryScore is higher even if client is newer', () => {
    const decision = syncService.resolveMasteryConflict(
      { masteryScore: 0.9, updatedAt: new Date('2026-11-29T10:00:00Z') },
      { masteryScore: 0.65, updatedAt: new Date('2026-11-30T10:00:00Z') },
    );
    expect(decision.winner).toBe('SERVER');
    expect(decision.masteryScore).toBe(0.9);
  });

  it('chooses latest timestamp when masteryScore is tied', () => {
    const decision = syncService.resolveMasteryConflict(
      { masteryScore: 0.8, updatedAt: new Date('2026-11-29T10:00:00Z') },
      { masteryScore: 0.8, updatedAt: new Date('2026-11-30T10:00:00Z') },
    );
    expect(decision.winner).toBe('CLIENT');
  });
});

