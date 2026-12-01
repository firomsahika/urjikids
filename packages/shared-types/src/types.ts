export type LanguageCode = 'OM' | 'AM' | 'EN';

export type AgeTier = 'EXPLORER_4_6' | 'BUILDER_7_9' | 'INNOVATOR_10_12';

export type SubjectCategory =
  | 'LITERACY'
  | 'ARITHMETIC'
  | 'READING'
  | 'STEM_LAB'
  | 'BLOCK_CODING'
  | 'MINI_GAME'
  | 'SCENE_EXPLORER';

export type LessonType =
  | 'TRACING'
  | 'WRITING_BOARD'
  | 'ARITHMETIC'
  | 'READING_ALOUD'
  | 'SPEAKING_DIALOGUE'
  | 'LISTENING_MEMORY'
  | 'STEM_SIM'
  | 'BLOCK_CODING'
  | 'QUIZ_PUZZLE'
  | 'SCENE_TAP'
  | 'MATCHING_LINE'
  | 'COLOR_QUIZ'
  | 'BODY_ORGANS'
  | 'DRAWING_BOARD'
  | 'HEALTH_ROUTINE'
  | 'MUSIC_STAGE';

export interface TrilingualText {
  om: string;
  am: string;
  en: string;
}

export interface AvatarConfig {
  mascot: 'urjii_star' | 'gelada_baboon' | 'ethiopian_wolf' | 'lion_cub';
  outfit: 'star_explorer' | 'habesha_kemis' | 'kuta_shamma' | 'oromo_aadaa';
  companion: 'none' | 'nyala_calf' | 'hornbill' | 'walia_ibex';
  unlockedItems: string[];
}

export interface ChildProfileDTO {
  id: string;
  parentId: string;
  displayName: string;
  birthYear: number;
  ageTier: AgeTier;
  primaryLearningLang: LanguageCode;
  bridgeLang: LanguageCode;
  avatarConfig: AvatarConfig;
  virtualStars: number;
  currentStreakDays: number;
  lastActiveDate?: string | null;
}

export interface Waypoint {
  x: number;
  y: number;
}

export interface TracingPayload {
  kind: 'TRACING';
  character: string;
  script: 'QUBEE' | 'FIDEL' | 'LATIN' | 'NUMERAL';
  svgPath: string;
  waypoints: Waypoint[];
  exampleWord: TrilingualText;
  exampleEmoji: string;
}

export interface ArithmeticPayload {
  kind: 'ARITHMETIC';
  level: 1 | 2 | 3;
  operands: [number, number];
  operator: '+' | '-' | '×' | '÷';
  answer: number;
  options: number[];
  itemType: 'mango' | 'injera' | 'coffee_bean' | 'nyala';
}

export interface ReadingAloudPayload {
  kind: 'READING_ALOUD';
  title: TrilingualText;
  sentences: Array<{
    om: string[];
    am: string[];
    en: string[];
    phoneticHint?: TrilingualText;
  }>;
}

export interface StemSimPayload {
  kind: 'STEM_SIM';
  labId: 'GERD_HYDRO' | 'COFFEE_BOTANY' | 'BODY_NUTRITION';
  title: TrilingualText;
  targetGoal: TrilingualText;
}

export interface BlockCodingPayload {
  kind: 'BLOCK_CODING';
  stageNumber: number;
  gridSize: number;
  startPos: [number, number];
  goalPos: [number, number];
  rocks: Array<[number, number]>;
  availableBlocks: Array<'MOVE_FORWARD' | 'TURN_RIGHT' | 'TURN_LEFT' | 'REPEAT_2' | 'REPEAT_3' | 'IF_ROCK_JUMP'>;
  maxBlocks: number;
}

export interface QuizPuzzlePayload {
  kind: 'QUIZ_PUZZLE';
  question: TrilingualText;
  targetConcept: string;
  options: Array<{
    id: string;
    label: TrilingualText;
    emoji: string;
    isCorrect: boolean;
  }>;
}

export type InteractionPayload =
  | TracingPayload
  | ArithmeticPayload
  | ReadingAloudPayload
  | StemSimPayload
  | BlockCodingPayload
  | QuizPuzzlePayload;

