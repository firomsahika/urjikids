import { createHash } from 'crypto';
import {
  TRACING_ITEMS,
  ARITHMETIC_ITEMS,
  QUIZ_ITEMS,
  SCENE_ENVIRONMENTS,
  READING_STORIES,
  BLOCK_CODING_STAGES,
} from './starter-data';
import {
  WRITING_BOARD_ITEMS,
  READING_LADDER_ITEMS,
  SPEAKING_DIALOGUES,
  LISTENING_MEMORY_ITEMS,
} from './language-skills-data';

export interface CompiledPackManifest {
  slug: string;
  version: number;
  itemCount: number;
  checksumSha256: string;
  bundleSizeBytes: number;
}

export function compilePackManifest(slug: string, payload: unknown, version = 1): CompiledPackManifest {
  const serialized = JSON.stringify(payload);
  const checksumSha256 = createHash('sha256').update(serialized).digest('hex');
  return {
    slug,
    version,
    itemCount: Array.isArray(payload) ? payload.length : 1,
    checksumSha256,
    bundleSizeBytes: Buffer.byteLength(serialized, 'utf8'),
  };
}

export function compileAllStarterManifests(): CompiledPackManifest[] {
  return [
    compilePackManifest('trilingual-tracing-v1', TRACING_ITEMS),
    compilePackManifest('ethiopian-arithmetic-v1', ARITHMETIC_ITEMS),
    compilePackManifest('sensory-quizzes-v1', QUIZ_ITEMS),
    compilePackManifest('scene-explorer-v1', SCENE_ENVIRONMENTS),
    compilePackManifest('ai-reading-stories-v1', READING_STORIES),
    compilePackManifest('block-coding-v1', BLOCK_CODING_STAGES),
    compilePackManifest('writing-board-v1', WRITING_BOARD_ITEMS),
    compilePackManifest('reading-ladder-v1', READING_LADDER_ITEMS),
    compilePackManifest('speaking-dialogues-v1', SPEAKING_DIALOGUES),
    compilePackManifest('listening-memory-v1', LISTENING_MEMORY_ITEMS),
  ];
}

export * from './starter-data';
export * from './language-skills-data';

