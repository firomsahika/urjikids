import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { SyncBatchRequest } from '@urjiikids/shared-types';

export interface MasteryConflictDecision {
  winner: 'SERVER' | 'CLIENT';
  masteryScore: number;
  updatedAt: Date;
}

@Injectable()
export class SyncService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Conflict Resolution Strategy (Architecture 2.1.4):
   * "Highest Mastery + Latest Timestamp Wins"
   */
  public resolveMasteryConflict(
    existing: { masteryScore: number; updatedAt: Date } | null,
    incoming: { masteryScore: number; updatedAt: Date },
  ): MasteryConflictDecision {
    if (!existing) {
      return { winner: 'CLIENT', masteryScore: incoming.masteryScore, updatedAt: incoming.updatedAt };
    }
    if (existing.masteryScore > incoming.masteryScore) {
      return { winner: 'SERVER', masteryScore: existing.masteryScore, updatedAt: existing.updatedAt };
    }
    if (incoming.masteryScore > existing.masteryScore) {
      return { winner: 'CLIENT', masteryScore: incoming.masteryScore, updatedAt: incoming.updatedAt };
    }
    // Equal masteryScore: latest timestamp wins
    if (existing.updatedAt.getTime() > incoming.updatedAt.getTime()) {
      return { winner: 'SERVER', masteryScore: existing.masteryScore, updatedAt: existing.updatedAt };
    }
    return { winner: 'CLIENT', masteryScore: incoming.masteryScore, updatedAt: incoming.updatedAt };
  }

  public async processSyncBatch(payload: SyncBatchRequest) {
    return this.prisma.$transaction(async (tx) => {
      let insertedLogs = 0;
      const serverMasteryOverrides: Array<{
        conceptKey: string;
        languageCode: string;
        masteryScore: number;
        easinessFactor: number;
        intervalMinutes: number;
        nextReviewAt: string;
        updatedAt: string;
      }> = [];

      // 1. Idempotent append of LearningActivityLog using client-side UUIDv7
      for (const log of payload.activityLogs) {
        const result = await tx.learningActivityLog.createMany({
          data: [
            {
              id: log.id,
              childId: log.childId,
              lessonId: log.lessonId,
              learningItemId: log.learningItemId,
              languageCode: log.languageCode,
              isCorrect: log.isCorrect,
              pronunciationScore: log.pronunciationScore ?? null,
              responseLatencyMs: log.responseLatencyMs,
              timeSpentMs: log.timeSpentMs,
              completedAtDevice: new Date(log.completedAtDevice),
            },
          ],
          skipDuplicates: true,
        });
        insertedLogs += result.count;
      }

      // 2. Conflict-resolved upserts for ChildConceptMastery
      for (const item of payload.masteryUpdates) {
        const existing = await tx.childConceptMastery.findUnique({
          where: {
            childId_conceptKey_languageCode: {
              childId: item.childId,
              conceptKey: item.conceptKey,
              languageCode: item.languageCode,
            },
          },
        });

        const incomingDate = new Date(item.updatedAt);
        const decision = this.resolveMasteryConflict(existing, {
          masteryScore: item.masteryScore,
          updatedAt: incomingDate,
        });

        if (decision.winner === 'SERVER' && existing) {
          serverMasteryOverrides.push({
            conceptKey: existing.conceptKey,
            languageCode: existing.languageCode,
            masteryScore: existing.masteryScore,
            easinessFactor: existing.easinessFactor,
            intervalMinutes: existing.intervalMinutes,
            nextReviewAt: existing.nextReviewAt.toISOString(),
            updatedAt: existing.updatedAt.toISOString(),
          });
          continue;
        }

        await tx.childConceptMastery.upsert({
          where: {
            childId_conceptKey_languageCode: {
              childId: item.childId,
              conceptKey: item.conceptKey,
              languageCode: item.languageCode,
            },
          },
          create: {
            id: item.id,
            childId: item.childId,
            conceptKey: item.conceptKey,
            languageCode: item.languageCode,
            attemptsCount: item.attemptsCount,
            correctCount: item.correctCount,
            masteryScore: item.masteryScore,
            easinessFactor: item.easinessFactor,
            intervalMinutes: item.intervalMinutes,
            nextReviewAt: new Date(item.nextReviewAt),
            lastLessonType: item.lastLessonType ?? null,
          },
          update: {
            attemptsCount: item.attemptsCount,
            correctCount: item.correctCount,
            masteryScore: item.masteryScore,
            easinessFactor: item.easinessFactor,
            intervalMinutes: item.intervalMinutes,
            nextReviewAt: new Date(item.nextReviewAt),
            lastLessonType: item.lastLessonType ?? null,
          },
        });
      }

      return {
        syncedAt: new Date().toISOString(),
        insertedLogs,
        serverMasteryOverrides,
      };
    });
  }
}

