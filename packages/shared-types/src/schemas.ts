import { z } from 'zod';

export const LanguageCodeSchema = z.enum(['OM', 'AM', 'EN']);
export const AgeTierSchema = z.enum(['EXPLORER_4_6', 'BUILDER_7_9', 'INNOVATOR_10_12']);
export const LessonTypeSchema = z.enum([
  'TRACING',
  'WRITING_BOARD',
  'ARITHMETIC',
  'READING_ALOUD',
  'SPEAKING_DIALOGUE',
  'LISTENING_MEMORY',
  'STEM_SIM',
  'BLOCK_CODING',
  'QUIZ_PUZZLE',
  'SCENE_TAP',
  'MATCHING_LINE',
  'COLOR_QUIZ',
  'BODY_ORGANS',
  'DRAWING_BOARD',
  'HEALTH_ROUTINE',
  'MUSIC_STAGE',
]);

export const TrilingualTextSchema = z.object({
  om: z.string().min(1),
  am: z.string().min(1),
  en: z.string().min(1),
});

export const OutboxActivityLogSchema = z.object({
  id: z.string().uuid(),
  childId: z.string().uuid(),
  lessonId: z.string().uuid(),
  learningItemId: z.string().uuid(),
  languageCode: LanguageCodeSchema,
  isCorrect: z.boolean(),
  pronunciationScore: z.number().min(0).max(1).nullable().optional(),
  responseLatencyMs: z.number().int().min(0),
  timeSpentMs: z.number().int().min(0),
  completedAtDevice: z.string().datetime(),
});

export const OutboxMasteryUpdateSchema = z.object({
  id: z.string().uuid(),
  childId: z.string().uuid(),
  conceptKey: z.string().min(1).max(128),
  languageCode: LanguageCodeSchema,
  attemptsCount: z.number().int().min(0),
  correctCount: z.number().int().min(0),
  masteryScore: z.number().min(0).max(1),
  easinessFactor: z.number().min(1.3).max(5.0),
  intervalMinutes: z.number().int().min(0),
  nextReviewAt: z.string().datetime(),
  lastLessonType: LessonTypeSchema.nullable().optional(),
  updatedAt: z.string().datetime(),
});

export const SyncBatchRequestSchema = z.object({
  deviceId: z.string().min(1).max(128),
  activityLogs: z.array(OutboxActivityLogSchema).max(500).default([]),
  masteryUpdates: z.array(OutboxMasteryUpdateSchema).max(500).default([]),
});

export type SyncBatchRequest = z.infer<typeof SyncBatchRequestSchema>;

export const CreateChildProfileSchema = z.object({
  displayName: z.string().min(1).max(64),
  birthYear: z.number().int().min(2012).max(2024),
  ageTier: AgeTierSchema,
  primaryLearningLang: LanguageCodeSchema.default('OM'),
  bridgeLang: LanguageCodeSchema.default('AM'),
  avatarConfig: z
    .object({
      mascot: z.enum(['urjii_star', 'gelada_baboon', 'ethiopian_wolf', 'lion_cub']).default('urjii_star'),
      outfit: z.enum(['star_explorer', 'habesha_kemis', 'kuta_shamma', 'oromo_aadaa']).default('star_explorer'),
      companion: z.enum(['none', 'nyala_calf', 'hornbill', 'walia_ibex']).default('nyala_calf'),
      unlockedItems: z.array(z.string()).default([]),
    })
    .default({}),
});

export type CreateChildProfileInput = z.infer<typeof CreateChildProfileSchema>;

