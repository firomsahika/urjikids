import { create } from 'zustand';
import {
  OfflineAdaptiveScheduler,
  type AgeTier,
  type AvatarConfig,
  type ChildProfileDTO,
  type LanguageCode,
  type LessonType,
  type MasteryState,
} from '@urjiikids/shared-types';
import type { SyncOutboxRecord } from '../db/localSchema';
import { createProfileOnServer, syncOutboxToServer } from '../services/apiClient';

const STORAGE_KEY = 'urjiikids_persisted_state_v1';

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

interface PersistedSlice {
  profiles: ChildProfileDTO[];
  activeChildId: string | null;
  activeLang: LanguageCode;
  dailyLimitMins: 20 | 30 | 45;
  masteryMap: Record<string, MasteryState>;
  lessonCounts: Record<string, number>;
  syncOutbox: SyncOutboxRecord[];
  lastSyncedAt: string | null;
}

function loadPersistedState(): Partial<PersistedSlice> {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      const raw = globalThis.localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Partial<PersistedSlice>;
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
  return {};
}

function savePersistedState(slice: PersistedSlice) {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(slice));
    }
  } catch {
    // Ignore storage errors
  }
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
  lastSyncedAt: string | null;
  isSyncing: boolean;

  selectProfile: (childId: string) => void;
  addChildProfile: (input: {
    displayName: string;
    birthYear: number;
    ageTier: AgeTier;
    primaryLearningLang: LanguageCode;
    mascot: AvatarConfig['mascot'];
  }) => void;
  setActiveLang: (lang: LanguageCode) => void;
  setDailyLimitMins: (mins: 20 | 30 | 45) => void;
  setSleepingTime: (sleeping: boolean) => void;
  syncPendingOutbox: () => Promise<boolean>;
  recordAttempt: (params: {
    conceptKey: string;
    lessonType: LessonType;
    isCorrect: boolean;
    score: number;
    starsEarned?: number;
    responseLatencyMs?: number;
  }) => MasteryState;
}

const persisted = loadPersistedState();

function persistFromState(s: AppState) {
  savePersistedState({
    profiles: s.profiles,
    activeChildId: s.activeChildId,
    activeLang: s.activeLang,
    dailyLimitMins: s.dailyLimitMins,
    masteryMap: s.masteryMap,
    lessonCounts: s.lessonCounts,
    syncOutbox: s.syncOutbox,
    lastSyncedAt: s.lastSyncedAt,
  });
}

export const useAppStore = create<AppState>((set, get) => ({
  profiles: persisted.profiles?.length ? persisted.profiles : INITIAL_PROFILES,
  activeChildId: persisted.activeChildId ?? INITIAL_PROFILES[0].id,
  activeLang: persisted.activeLang ?? 'OM',
  dailyLimitMins: persisted.dailyLimitMins ?? 30,
  isSleepingTime: false,
  masteryMap: persisted.masteryMap ?? {},
  lessonCounts: persisted.lessonCounts ?? {},
  syncOutbox: persisted.syncOutbox ?? [],
  lastSyncedAt: persisted.lastSyncedAt ?? null,
  isSyncing: false,

  selectProfile: (childId) =>
    set((state) => {
      const found = state.profiles.find((p) => p.id === childId);
      const next = {
        ...state,
        activeChildId: childId,
        activeLang: found ? found.primaryLearningLang : state.activeLang,
      };
      persistFromState(next);
      return next;
    }),

  addChildProfile: (input) => {
    const parentId = '01930000-0000-7000-8000-000000000000';
    const bridgeLang: LanguageCode =
      input.primaryLearningLang === 'OM' ? 'AM' : input.primaryLearningLang === 'AM' ? 'EN' : 'OM';
    const newChild: ChildProfileDTO = {
      id: createSimpleUuidV7(),
      parentId,
      displayName: input.displayName.trim(),
      birthYear: input.birthYear,
      ageTier: input.ageTier,
      primaryLearningLang: input.primaryLearningLang,
      bridgeLang,
      avatarConfig: {
        mascot: input.mascot,
        outfit: 'star_explorer',
        companion: 'nyala_calf',
        unlockedItems: ['outfit_star_explorer'],
      },
      virtualStars: 10,
      currentStreakDays: 1,
    };

    set((state) => {
      const next = {
        ...state,
        profiles: [...state.profiles, newChild],
        activeChildId: newChild.id,
        activeLang: newChild.primaryLearningLang,
      };
      persistFromState(next);
      return next;
    });

    // Fire-and-forget backend sync when API is available
    void createProfileOnServer(parentId, {
      displayName: newChild.displayName,
      birthYear: newChild.birthYear,
      ageTier: newChild.ageTier,
      primaryLearningLang: newChild.primaryLearningLang,
      bridgeLang: newChild.bridgeLang,
      avatarConfig: newChild.avatarConfig,
    });
  },

  setActiveLang: (lang) =>
    set((state) => {
      const next = { ...state, activeLang: lang };
      persistFromState(next);
      return next;
    }),

  setDailyLimitMins: (mins) =>
    set((state) => {
      const next = { ...state, dailyLimitMins: mins };
      persistFromState(next);
      return next;
    }),

  setSleepingTime: (sleeping) => set({ isSleepingTime: sleeping }),

  syncPendingOutbox: async () => {
    const state = get();
    const pending = state.syncOutbox.filter((r) => r.status === 'PENDING');
    if (pending.length === 0) return true;
    set({ isSyncing: true });

    const masteryUpdates = pending.map((r) => {
      const parsed = JSON.parse(r.payloadJson);
      return {
        id: r.id,
        childId: parsed.childId as string,
        conceptKey: parsed.conceptKey as string,
        languageCode: parsed.languageCode as LanguageCode,
        attemptsCount: parsed.attemptsCount as number,
        correctCount: parsed.correctCount as number,
        masteryScore: parsed.masteryScore as number,
        easinessFactor: parsed.easinessFactor as number,
        intervalMinutes: parsed.intervalMinutes as number,
        nextReviewAt: new Date(parsed.nextReviewAtEpoch ?? Date.now()).toISOString(),
        lastLessonType: (parsed.recommendedLessonType as string) ?? null,
        updatedAt: new Date(r.createdAtEpochMs).toISOString(),
      };
    });

    const result = await syncOutboxToServer({
      deviceId: 'urjiikids-web-client',
      masteryUpdates,
    });

    if (!result) {
      set({ isSyncing: false });
      return false;
    }

    const syncedIds = new Set(pending.map((p) => p.id));
    set((s) => {
      const next = {
        ...s,
        isSyncing: false,
        lastSyncedAt: new Date().toISOString(),
        syncOutbox: s.syncOutbox.filter((item) => !syncedIds.has(item.id)),
      };
      persistFromState(next);
      return next;
    });
    return true;
  },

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
    set((s) => {
      const next = {
        ...s,
        masteryMap: { ...s.masteryMap, [key]: nextMastery },
        lessonCounts: { ...s.lessonCounts, [countKey]: (s.lessonCounts[countKey] ?? 0) + 1 },
        syncOutbox: [...s.syncOutbox, outboxEntry],
        profiles: s.profiles.map((p) =>
          p.id === childId ? { ...p, virtualStars: p.virtualStars + starsEarned } : p,
        ),
      };
      persistFromState(next);
      return next;
    });

    // Trigger background sync if online
    void get().syncPendingOutbox();

    return nextMastery;
  },
}));
