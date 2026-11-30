/**
 * Client-side Offline SQLite DDL (Architecture 4.1)
 * Mirrors Drizzle ORM + expo-sqlite schema for 100% offline execution & delta sync outbox.
 */
export const LOCAL_SQLITE_DDL = [
  `CREATE TABLE IF NOT EXISTS local_downloaded_packs (
    id TEXT PRIMARY KEY NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    version INTEGER NOT NULL,
    local_path TEXT NOT NULL,
    checksum_sha256 TEXT NOT NULL,
    is_verified INTEGER NOT NULL DEFAULT 0,
    installed_at_epoch INTEGER NOT NULL
  );`,
  `CREATE TABLE IF NOT EXISTS local_concept_mastery (
    id TEXT PRIMARY KEY NOT NULL,
    child_id TEXT NOT NULL,
    concept_key TEXT NOT NULL,
    language_code TEXT NOT NULL,
    attempts_count INTEGER NOT NULL DEFAULT 0,
    correct_count INTEGER NOT NULL DEFAULT 0,
    mastery_score REAL NOT NULL DEFAULT 0.0,
    easiness_factor REAL NOT NULL DEFAULT 2.50,
    interval_minutes INTEGER NOT NULL DEFAULT 0,
    next_review_epoch INTEGER NOT NULL,
    last_lesson_type TEXT,
    updated_at_epoch INTEGER NOT NULL,
    UNIQUE(child_id, concept_key, language_code)
  );`,
  `CREATE TABLE IF NOT EXISTS sync_outbox (
    id TEXT PRIMARY KEY NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    operation TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    created_at_epoch_ms INTEGER NOT NULL,
    retry_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'PENDING'
  );`,
] as const;

export interface SyncOutboxRecord {
  id: string;
  entityType: 'ACTIVITY_LOG' | 'MASTERY_UPDATE';
  entityId: string;
  operation: 'INSERT' | 'UPDATE';
  payloadJson: string;
  createdAtEpochMs: number;
  status: 'PENDING' | 'PROCESSING' | 'FAILED';
}

