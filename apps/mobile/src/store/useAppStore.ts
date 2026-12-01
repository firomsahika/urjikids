import { create } from 'zustand';
import {
  OfflineAdaptiveScheduler,
  type ChildProfileDTO,
  type LanguageCode,
  type LessonType,
  type MasteryState,
} from '@urjiikids/shared-types';
import type { SyncOutboxRecord } from '../db/localSchema';

const INITIAL_PROFILES: ChildProfileDTO[] = [
  {
    id: '01930000-0000-7000-8000-000000000001',
    parentId: '01930000-0000-7000-8000-000000000000',
    displayName: 'Bontu',
    birthYear: 2020,
    ageTier: 'EXPLORER_4_6',
    primaryLearningLang: 'OM',
    bridgeLang: 'AM',
    avatarConfig: {
      mascot: 'urjii_star',
      outfit: 'oromo_aadaa',
      companion: 'nyala_calf',
      unlockedItems: ['outfit_oromo', 'companion_nyala'],
    },
    virtualStars: 25,
    currentStreakDays: 4,
  },
  {
    id: '01930000-0000-7000-8000-000000000002',
    parentId: '01930000-0000-7000-8000-000000000000',
    displayName: 'Dawit',
    birthYear: 2017,
    ageTier: 'BUILDER_7_9',
    primaryLearningLang: 'AM',
    bridgeLang: 'EN',
    avatarConfig: {
      mascot: 'lion_cub',
      outfit: 'habesha_kemis',
      companion: 'hornbill',
      unlockedItems: ['outfit_kemis'],
    },
    virtualStars: 48,
    currentStreakDays: 7,
  },
  {
    id: '01930000-0000-7000-8000-000000000003',
    parentId: '01930000-0000-7000-8000-000000000000',
    displayName: 'Chaltu',
    birthYear: 2015,
    ageTier: 'INNOVATOR_10_12',
    primaryLearningLang: 'EN',
    bridgeLang: 'OM',
    avatarConfig: {
      mascot: 'ethiopian_wolf',
      outfit: 'star_explorer',
      companion: 'walia_ibex',
      unlockedItems: ['companion_walia'],
    },
    virtualStars: 95,
    currentStreakDays: 12,
  },
];

function createSimpleUuidV7(): string {
  const hex = Date.now().toString(16).padStart(12, '0');
  const rand = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .padStart(4, '0');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-7000-8000-${rand}00000000`;
}

interface AppState {
  profiles: ChildProfileDTO[];
  activeChildId: string | null;
  activeLang: LanguageCode;
  dailyLimitMins: 20 | 30 | 45;
  isSleepingTime: boolean;
  masteryMap: Record<string, MasteryState>;
  lessonCounts: Record<string, number>;
  syncOutbox: SyncOutboxRecord[];

  selectProfile: (childId: string) => void;
  setActiveLang: (lang: LanguageCode) => void;
  setDailyLimitMins: (mins: 20 | 30 | 45) => void;
  setSleepingTime: (sleeping: boolean) => void;
  recordAttempt: (params: {
    conceptKey: string;
    lessonType: LessonType;
    isCorrect: boolean;
    score: number;
    starsEarned?: number;
    responseLatencyMs?: number;
  }) => MasteryState;
}

export const useAppStore = create<AppState>((set, get) => ({
  profiles: INITIAL_PROFILES,
  activeChildId: INITIAL_PROFILES[0].id,
  activeLang: 'OM',
  dailyLimitMins: 30,
  isSleepingTime: false,
  masteryMap: {},
  lessonCounts: {},
  syncOutbox: [],

  selectProfile: (childId) =>
    set((state) => {
      const found = state.profiles.find((p) => p.id === childId);
      return {
        activeChildId: childId,
        activeLang: found ? found.primaryLearningLang : state.activeLang,
      };
    }),

  setActiveLang: (lang) => set({ activeLang: lang }),
  setDailyLimitMins: (mins) => set({ dailyLimitMins: mins }),
  setSleepingTime: (sleeping) => set({ isSleepingTime: sleeping }),

  recordAttempt: ({ conceptKey, lessonType, isCorrect, score, starsEarned = 0, responseLatencyMs = 1500 }) => {
    const state = get();
    const childId = state.activeChildId ?? state.profiles[0].id;
    const key = `${childId}:${conceptKey}:${state.activeLang}`;
    const prev = state.masteryMap[key] ?? null;

    const nextMastery = OfflineAdaptiveScheduler.calculateNextReview(prev, {
      childId,
      conceptKey,
      languageCode: state.activeLang,
      isCorrect,
      score,
      currentLessonType: lessonType,
      responseLatencyMs,
    });

    const outboxEntry: SyncOutboxRecord = {
      id: createSimpleUuidV7(),
      entityType: 'MASTERY_UPDATE',
      entityId: key,
      operation: prev ? 'UPDATE' : 'INSERT',
      payloadJson: JSON.stringify({
        childId,
        conceptKey,
        languageCode: state.activeLang,
        ...nextMastery,
      }),
      createdAtEpochMs: Date.now(),
      status: 'PENDING',
    };

    const countKey = `${childId}:${lessonType}`;
    set((s) => ({
      masteryMap: { ...s.masteryMap, [key]: nextMastery },
      lessonCounts: { ...s.lessonCounts, [countKey]: (s.lessonCounts[countKey] ?? 0) + 1 },
      syncOutbox: [...s.syncOutbox, outboxEntry],
      profiles: s.profiles.map((p) =>
        p.id === childId ? { ...p, virtualStars: p.virtualStars + starsEarned } : p,
      ),
    }));

    return nextMastery;
  },
}));

