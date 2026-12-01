import type { AgeTier, LanguageCode, TrilingualText } from '@urjiikids/shared-types';

const API_BASE =
  (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_API_URL) ||
  'http://localhost:3001';

async function postJson<T>(path: string, body: unknown, timeoutMs = 2500): Promise<T | null> {
  if (typeof fetch === 'undefined') return null;
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller?.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function syncOutboxToServer(params: {
  deviceId: string;
  masteryUpdates: Array<{
    id: string;
    childId: string;
    conceptKey: string;
    languageCode: LanguageCode;
    attemptsCount: number;
    correctCount: number;
    masteryScore: number;
    easinessFactor: number;
    intervalMinutes: number;
    nextReviewAt: string;
    lastLessonType?: string | null;
    updatedAt: string;
  }>;
}) {
  return postJson<{ acceptedMasteryUpdates: number }>('/api/v1/sync', {
    deviceId: params.deviceId,
    activityLogs: [],
    masteryUpdates: params.masteryUpdates,
  });
}

export async function createProfileOnServer(
  parentId: string,
  payload: {
    displayName: string;
    birthYear: number;
    ageTier: AgeTier;
    primaryLearningLang: LanguageCode;
    bridgeLang: LanguageCode;
    avatarConfig: {
      mascot: 'urjii_star' | 'gelada_baboon' | 'ethiopian_wolf' | 'lion_cub';
      outfit: 'star_explorer' | 'habesha_kemis' | 'kuta_shamma' | 'oromo_aadaa';
      companion: 'none' | 'nyala_calf' | 'hornbill' | 'walia_ibex';
      unlockedItems: string[];
    };
  },
) {
  return postJson<{ child: { id: string } }>(`/api/v1/profiles/${parentId}`, payload);
}

export async function evaluateSpeakingTurnWithAi(params: {
  targetLang: LanguageCode;
  turnLevel: 'GREETINGS' | 'INTRODUCTIONS' | 'EVERYDAY';
  childTranscript: string;
  expectedPhrase: string;
}) {
  return postJson<{
    provider: string;
    isFluent: boolean;
    pronunciationScore: number;
    reply: TrilingualText;
  }>('/api/v1/ai/conversation', params, 3500);
}

