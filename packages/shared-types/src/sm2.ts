import type { LanguageCode, LessonType } from './types';

export interface SM2Input {
  childId: string;
  conceptKey: string;
  languageCode: LanguageCode;
  isCorrect: boolean;
  /** Normalized quality metric 0.0 to 1.0 (0.0 = total fail, 1.0 = perfect) */
  score: number;
  currentLessonType: LessonType;
  /** Optional response latency in ms; > 4000ms caps quality score per PRD 3.4 */
  responseLatencyMs?: number;
}

export interface MasteryState {
  attemptsCount: number;
  correctCount: number;
  masteryScore: number;
  easinessFactor: number;
  intervalMinutes: number;
  nextReviewAtEpoch: number;
  recommendedLessonType: LessonType;
}

/**
 * Modified SM-2 Spaced-Repetition Scheduler (PRD Section 3.4 & Architecture 4.2).
 * Runs 100% offline on-device and deterministically schedules concept reviews.
 */
export class OfflineAdaptiveScheduler {
  private static readonly LESSON_TYPE_ROTATION: Record<string, LessonType[]> = {
    TRACING: ['QUIZ_PUZZLE', 'SCENE_TAP', 'TRACING'],
    READING_ALOUD: ['QUIZ_PUZZLE', 'TRACING', 'READING_ALOUD'],
    ARITHMETIC: ['QUIZ_PUZZLE', 'STEM_SIM', 'ARITHMETIC'],
    QUIZ_PUZZLE: ['TRACING', 'READING_ALOUD', 'QUIZ_PUZZLE'],
    STEM_SIM: ['QUIZ_PUZZLE', 'BLOCK_CODING', 'STEM_SIM'],
    BLOCK_CODING: ['QUIZ_PUZZLE', 'ARITHMETIC', 'BLOCK_CODING'],
    SCENE_TAP: ['QUIZ_PUZZLE', 'READING_ALOUD', 'SCENE_TAP'],
  };

  public static calculateNextReview(
    currentState: MasteryState | null,
    input: SM2Input,
    nowEpochMs: number = Date.now(),
  ): MasteryState {
    let ef = currentState?.easinessFactor ?? 2.5;
    const attempts = (currentState?.attemptsCount ?? 0) + 1;
    const isFastAndCorrect = input.isCorrect && (input.responseLatencyMs === undefined || input.responseLatencyMs <= 4000);
    const correct = (currentState?.correctCount ?? 0) + (input.isCorrect ? 1 : 0);
    let interval = currentState?.intervalMinutes ?? 0;

    // Penalize slow responses (> 4s) even if correct, per PRD 3.4
    const effectiveScore = isFastAndCorrect ? input.score : Math.min(input.score, 0.45);
    const q = Math.round(Math.max(0, Math.min(1, effectiveScore)) * 5);

    if (q < 3 || !isFastAndCorrect) {
      // FAILED OR SLOW REPETITION: Immediate re-queue within 10 minutes
      interval = 10;
      ef = Math.max(1.3, ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    } else {
      // SUCCESSFUL REPETITION: Expanding intervals
      if (interval === 0) {
        interval = 1440; // 1 Day
      } else if (interval === 10 || interval === 1440) {
        interval = 8640; // 6 Days
      } else {
        interval = Math.round(interval * ef);
      }
      ef = Math.max(1.3, ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    }

    const recommendedLessonType =
      input.isCorrect && isFastAndCorrect
        ? input.currentLessonType
        : this.rotateExerciseFormat(input.currentLessonType, attempts);

    const calculatedMastery = Math.min(1.0, Math.max(0.0, (correct / attempts) * (ef / 2.5)));

    return {
      attemptsCount: attempts,
      correctCount: correct,
      masteryScore: Number(calculatedMastery.toFixed(2)),
      easinessFactor: Number(ef.toFixed(2)),
      intervalMinutes: interval,
      nextReviewAtEpoch: nowEpochMs + interval * 60 * 1000,
      recommendedLessonType,
    };
  }

  private static rotateExerciseFormat(currentType: LessonType, seed: number): LessonType {
    const options = this.LESSON_TYPE_ROTATION[currentType] ?? ['QUIZ_PUZZLE'];
    return options[seed % options.length];
  }
}

