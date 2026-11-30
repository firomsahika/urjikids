# **System Architecture & Prisma Database Schema: UrjiiKids Platform**

Production Technical Specification Aligned with Product Requirements Document (PRD) v3.0

---

# **1\. Architectural Overview & Core Design Principles**

The UrjiiKids platform is built specifically for regions with intermittent internet access, low-end mobile hardware, and diverse multi-lingual requirements across East Africa and diaspora markets. The architecture strictly enforces a local-first operational model powered by a multi-tiered AI pipeline.

## **1.1 Local-First / Offline-First Single Source of Truth (SSOT)**

The client runtime operates on a strict single-directional data access layer where the user interface never queries network endpoints directly during gameplay or core learning sessions.

* **Client Read/Write Isolation**: The React Native application UI thread reads directly from an encrypted on-device SQLite database managed via Drizzle ORM and fast key-value storage via `react-native-mmkv`.  
* **Zero-Network Runtime**: Lessons, asset bundles, interactive stroke validation, and spaced-repetition logic execute fully offline. Network connectivity is treated as an asynchronous transport layer solely responsible for pulling signed bundle deltas and pushing outbox queues.  
* **Performance Guarantees**: UI frame renders remain strictly locked at 60fps even on entry-level Android devices with 2GB RAM by preventing main-thread I/O blocking during local database queries.

## **1.2 Three-Tier Hybrid AI Execution Pipeline**

To balance zero-latency interactive execution, low operational cost, and cloud-driven dynamic capabilities, intelligence operations are split across three distinct tiers.

| Tier | Environment | Runtime / Tech Stack | Primary Responsibilities | Target Latency / Cost |
| :---- | :---- | :---- | :---- | :---- |
| **Tier 1** | Local Native UI Thread | `@shopify/react-native-skia` canvas, bundled studio OGG/Opus audio | Deterministic geometric stroke-path validation for Qubee, Amharic Fidel, numbers, and basic shape tracing. Instant visual & static audio feedback. | `< 16ms` latency`$0.00` API cost |
| **Tier 2** | Local C++ JSI Runtime | `Sherpa-ONNX` C++ runtime, `int8` quantized CTC acoustic models | On-device speech recognition and read-aloud pronunciation scoring for Afaan Oromo and Amharic without active network connections. | `< 120ms` latency`$0.00` API cost |
| **Tier 3** | NestJS Backend Proxy | `Addis Scribe Streaming` (STT), `Addis Voices 2` (TTS), `Addis-Aleph-1` (LLM) | Dynamic contextual story generation, open-ended trilingual dictionary queries, advanced parent analytics summaries, and Redis-cached audio synthesis. | Sub-second streamingOptimized via server cache |

## **1.3 Delta Outbox Sync Engine**

Client state mutations are committed atomically within local transaction boundaries to ensure zero data loss across unexpected process terminations or battery drain.

```
+-----------------------------------------------------------------------+
|                       REACT NATIVE CLIENT                             |
|                                                                       |
|  [ User Action ] ---> ( Local Database Mutation )                     |
|                                |                                      |
|                                v                                      |
|                    [ Insert into sync_outbox ]                        |
|                                |                                      |
|                                v                                      |
|                   [ Background Outbox Worker ]                        |
+--------------------------------|--------------------------------------+
                                 |
                     Asynchronous JSON Delta Payload
                     (Client UUIDv7 / Idempotent)
                                 |
                                 v
+--------------------------------|--------------------------------------+
|                       NESTJS BACKEND SYSTEM                           |
|                                                                       |
|                    POST /api/v1/sync Endpoint                         |
|                                |                                      |
|                                v                                      |
|               ( Prisma Transaction & DB Upsert )                      |
+-----------------------------------------------------------------------+
```

1. **Atomic Outbox Writes**: Any interaction generating persistent state (e.g., activity completion, concept mastery updates) writes simultaneously to the domain table and the `sync_outbox` queue in local SQLite.  
2. **Idempotent Background Dispatch**: A background network worker collects pending outbox items, serializes them into UUIDv7-identified delta payloads, and posts them to `/api/v1/sync` when a valid connection is detected.  
3. **Server Consolidation**: The NestJS gateway processes incoming deltas within single Prisma transaction blocks, executing idempotent upserts against PostgreSQL 16 based on the client-generated UUIDv7 keys.

---

# **2\. End-to-End System Architecture Diagram & Data Flows**

```
+---------------------------------------------------------------------------------------------------------+
|                                    CLIENT LAYER (React Native / Expo)                                   |
|                                                                                                         |
|  +---------------------------+  +---------------------------+  +-------------------------------------+  |
|  |   Skia 60fps Canvas UI    |  |   Reanimated v4 Engine    |  |   Sherpa-ONNX TurboModule (C++)    |  |
|  |  (Tracing & Mini-Games)   |  |   (Transitions & Anim)    |  |  (int8 CTC Native Speech Recog)     |  |
|  +-------------+-------------+  +-------------+-------------+  +------------------+------------------+  |
|                |                              |                                   |                     |
|                +------------------------------+-----------------------------------+                     |
|                                               |                                                         |
|  +--------------------------------------------v------------------------------------------------------+  |
|  |                            Client Storage & Local Orchestration                                   |  |
|  |  +-------------------------------------+  +----------------------------------------------------+  |  |
|  |  |  Drizzle ORM over expo-sqlite        |  |  react-native-mmkv                                 |  |  |
|  |  |  (local_mastery, sync_outbox)       |  |  (Session, UI State, Feature Flags)                |  |  |
|  |  +-------------------------------------+  +----------------------------------------------------+  |  |
|  |  +---------------------------------------------------------------------------------------------+  |  |
|  |  |  Local File Store (Asset Bundles, OGG Audio, Canvas Vectors, Quantized ONNX Models)         |  |  |
|  |  +---------------------------------------------------------------------------------------------+  |  |
|  +--------------------------------------------+------------------------------------------------------+  |
+-----------------------------------------------|---------------------------------------------------------+
                                                |
                               HTTPS Transport / Outbox Payload
                                                |
+-----------------------------------------------v---------------------------------------------------------+
|                                SYNC & CONTENT DELIVERY LAYER                                            |
|                                                                                                         |
|  +---------------------------------------------------------------------------------------------------+  |
|  |  Cloudflare R2 Storage CDN (Modular Content Packs: 15–25 MB SHA-256 Verified Bundles)             |  |
|  +---------------------------------------------------------------------------------------------------+  |
+-----------------------------------------------|---------------------------------------------------------+
                                                |
                               REST API / WebSocket Gateways
                                                |
+-----------------------------------------------v---------------------------------------------------------+
|                                CLOUD BACKEND LAYER (NestJS Framework)                                   |
|                                                                                                         |
|  +---------------------------------------------------------------------------------------------------+  |
|  |  NestJS API Gateway & Controller Layer                                                            |  |
|  |  (Authentication, Content Registry, Outbox Sync Engine, Payment Webhook Handlers)                  |  |
|  +-------+--------------------+-------------------+-----------------------+-------------------+------+  |
|          |                    |                   |                       |                   |         |
|          v                    v                   v                       v                   v         |
|  +---------------+  +------------------+  +---------------+  +---------------------+  +------------------+  |
|  | PostgreSQL 16 |  |  Redis Cache     |  | Addis AI Proxy|  |  Payment Gateways   |  | Store Gateways   |  |
|  | (Prisma ORM)  |  |  (Tokens, TTS)   |  | (STT/TTS/LLM) |  |  (Telebirr, Chapa)  |  | (Stripe, IAP)    |  |
|  +---------------+  +------------------+  +---------------+  +---------------------+  +------------------+  |
+---------------------------------------------------------------------------------------------------------+
```

## **2.1 Primary Runtime Flows**

### **1\. Offline Tracing & SM-2 Spaced-Repetition Loop**

* The child selects a tracing or arithmetic activity.  
* The UI loads coordinate waypoints directly from `local_learning_items` in SQLite.  
* Touch events are captured at 60fps on the `@shopify/react-native-skia` canvas, evaluating geometric distance against expected path vectors natively.  
* Upon item completion, the local SM-2 algorithm evaluates latency and accuracy metrics, updating `local_concept_mastery` directly within SQLite.  
* A record is appended to `sync_outbox` containing the performance payload.

### **2\. Edge Speech Pronunciation Verification Flow**

* During a reading lesson, the UI requests pronunciation evaluation for a target phoneme or phrase (e.g., Amharic Fidel or Afaan Oromo word).  
* The native microphone stream is routed to a volatile, unpersisted memory buffer.  
* The `Sherpa-ONNX TurboModule` passes the PCM audio buffer directly across the JavaScript Native Interface (JSI) into the native C++ runtime.  
* The local `int8` CTC model returns phoneme probability matrices and a confidence score under 120ms.  
* The UI displays immediate star rewards based on the output score, and the PCM buffer is immediately released from volatile memory.

### **3\. Modular Content Pack Download & Verification Flow**

* The app compares local installed pack manifests against remote metadata via `/api/v1/content/packs`.  
* When a user requests a new content module, the app fetches the 15–25 MB payload directly from Cloudflare R2 CDN over HTTPS.  
* Upon download completion, the client computes the SHA-256 hash of the archive file in native code.  
* If the calculated checksum matches the API metadata hash, the package is unzipped into the local app storage, and its SQLite database seed is merged into `expo-sqlite`.  
* If checksum validation fails, the corrupted package archive is deleted immediately.

### **4\. Bidirectional Delta Outbox Sync & Conflict Resolution Flow**

* Upon detecting an active internet connection, the outbox worker queries `sync_outbox` for records where `status = 'PENDING'`.  
* Mutations are packaged into a batched JSON array and POSTed to `/api/v1/sync`.  
* The NestJS backend processes the payload inside a single database transaction using Prisma:  
  * `LearningActivityLog` records are appended using their client-side UUIDv7 identifiers.  
  * `ChildConceptMastery` records undergo server-side update evaluations.  
* **Conflict Resolution Strategy**: Client state uses a **"Highest Mastery \+ Latest Timestamp Wins"** algorithm. If a server state shows a higher mastery score or a more recent `updatedAt` timestamp than an incoming payload, the server state is preserved and sent back in the sync response payload to update the client's local SQLite database.

---

# **3\. Complete Production Prisma Database Schema (`schema.prisma`)**

```
// =============================================================================
// PRISMA DATABASE SCHEMA: UrjiiKids Platform (v3.0)
// Target Engine: PostgreSQL 16+
// ORM: Prisma Client API
// =============================================================================

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider      = "prisma-client-js"
  binaryTargets = ["native", "debian-openssl-3.0.x", "linux-musl-arm64-openssl-3.0.x"]
}

// -----------------------------------------------------------------------------
// ENUMS
// -----------------------------------------------------------------------------

enum OrgType {
  SCHOOL
  NGO
  PILOT_PARTNER
}

enum MarketRegion {
  DOMESTIC_ET
  DIASPORA
}

enum LanguageCode {
  OM // Afaan Oromo
  AM // Amharic
  EN // English
}

enum AgeTier {
  EXPLORER_4_6
  BUILDER_7_9
  INNOVATOR_10_12
}

enum SubjectCategory {
  LITERACY
  ARITHMETIC
  READING
  STEM_LAB
  BLOCK_CODING
  MINI_GAME
  SCENE_EXPLORER
}

enum LessonType {
  TRACING
  ARITHMETIC
  READING_ALOUD
  STEM_SIM
  BLOCK_CODING
  QUIZ_PUZZLE
  SCENE_TAP
}

enum PaymentProvider {
  TELEBIRR
  CHAPA
  CBE_BIRR
  STRIPE
  APPLE_IAP
  GOOGLE_PLAY
}

enum SubscriptionStatus {
  PENDING
  ACTIVE
  PAST_DUE
  CANCELED
  EXPIRED
}

// -----------------------------------------------------------------------------
// MULTI-TENANT & USER ACCOUNT MODELS
// -----------------------------------------------------------------------------

/// Organizations managing multi-seat institutional access (Schools, NGOs, Partners)
model Organization {
  id               String          @id @default(uuid()) @db.Uuid
  name             String          @db.VarChar(191)
  orgType          OrgType         @default(SCHOOL)
  city             String?         @db.VarChar(100)
  region           String?         @db.VarChar(100)
  seatLimit        Int             @default(50)
  licenseExpiresAt DateTime        @db.Timestamptz(6)
  createdAt        DateTime        @default(now()) @db.Timestamptz(6)
  updatedAt        DateTime        @updatedAt @db.Timestamptz(6)

  // Relations
  parents          ParentAccount[]

  @@map("organizations")
}

/// Primary parent/guardian account supporting domestic mobile OTP and diaspora auth
model ParentAccount {
  id                   String          @id @default(uuid()) @db.Uuid
  organizationId       String?         @db.Uuid
  phoneE164            String?         @unique @db.VarChar(32) // Domestic primary key (+251...)
  email                String?         @unique @db.VarChar(191) // Diaspora primary key
  passwordHash         String?         @db.VarChar(255)
  marketRegion         MarketRegion    @default(DOMESTIC_ET)
  preferredUiLang      LanguageCode    @default(AM)
  dailyScreenLimitMins Int             @default(30) // Range 20-45 mins
  parentalPinHash      String?         @db.VarChar(255) // Optional pin override for math gate
  createdAt            DateTime        @default(now()) @db.Timestamptz(6)
  updatedAt            DateTime        @updatedAt @db.Timestamptz(6)

  // Relations
  organization         Organization?   @relation(fields: [organizationId], references: [id], onDelete: SetNull)
  children             ChildProfile[]
  subscriptions        Subscription[]

  @@index([marketRegion])
  @@map("parent_accounts")
}

/// Child profile (max 4 per parent account) storing avatar configurations and progress summaries
model ChildProfile {
  id                  String               @id @default(uuid()) @db.Uuid
  parentId            String               @db.Uuid
  displayName         String               @db.VarChar(64)
  birthYear           Int                  @db.SmallInt
  ageTier             AgeTier              @default(EXPLORER_4_6)
  primaryLearningLang LanguageCode         @default(OM)
  bridgeLang          LanguageCode         @default(AM)
  
  /// JSON Structure:
  /// {
  ///   "mascot": "qubee_fox",
  ///   "outfit": "traditional_habesha_kemis",
  ///   "companion": "nyala_calf",
  ///   "unlockedItems": ["outfit_01", "companion_04"]
  /// }
  avatarConfig        Json                 @default("{}") @db.JsonB
  
  virtualStars        Int                  @default(0)
  currentStreakDays   Int                  @default(0)
  lastActiveDate      DateTime?            @db.Date
  deletedAt           DateTime?            @db.Timestamptz(6) // Soft delete support
  createdAt           DateTime             @default(now()) @db.Timestamptz(6)
  updatedAt           DateTime             @updatedAt @db.Timestamptz(6)

  // Relations
  parent              ParentAccount        @relation(fields: [parentId], references: [id], onDelete: Cascade)
  conceptMasteries    ChildConceptMastery[]
  activityLogs        LearningActivityLog[]

  @@index([parentId, deletedAt])
  @@map("child_profiles")
}

// -----------------------------------------------------------------------------
// CURRICULUM & OFFLINE CONTENT PACK MODELS
// -----------------------------------------------------------------------------

/// Modular versioned offline content packages hosted on Cloudflare R2 CDN
model ContentPack {
  id               String          @id @default(uuid()) @db.Uuid
  slug             String          @unique @db.VarChar(128) // e.g., "om-lit-level1"
  ageTier          AgeTier
  subject          SubjectCategory
  version          Int             @default(1)
  bundleSizeBytes  BigInt
  r2ManifestUrl    String          @db.VarChar(512)
  checksumSha256   String          @db.Char(64)
  isFreeTier       Boolean         @default(false)
  publishedAt      DateTime        @default(now()) @db.Timestamptz(6)
  createdAt        DateTime        @default(now()) @db.Timestamptz(6)

  // Relations
  lessons          Lesson[]

  @@index([ageTier, subject])
  @@map("content_packs")
}

/// Ordered lessons container inside content packages
model Lesson {
  id                   String         @id @default(uuid()) @db.Uuid
  packId               String         @db.Uuid
  sequenceOrder        Int            @db.SmallInt
  lessonType           LessonType
  
  /// JSON Structure: { "om": "Barnoota 1", "am": "ትምህርት 1", "en": "Lesson 1" }
  titleI18n            Json           @db.JsonB
  
  estimatedDurationSecs Int           @default(300)
  starReward           Int            @default(5)
  createdAt            DateTime       @default(now()) @db.Timestamptz(6)

  // Relations
  pack                 ContentPack    @relation(fields: [packId], references: [id], onDelete: Cascade)
  learningItems        LearningItem[]
  activityLogs         LearningActivityLog[]

  @@index([packId, sequenceOrder])
  @@map("lessons")
}

/// Individual interactive learning steps within a lesson
model LearningItem {
  id                   String         @id @default(uuid()) @db.Uuid
  lessonId             String         @db.Uuid
  itemOrder            Int            @db.SmallInt
  conceptKey           String         @db.VarChar(128) // e.g., "qubee_dh", "fidel_ha", "stem_gerd"
  
  /// JSON Structure: Prompts per supported language
  promptI18n           Json           @db.JsonB
  
  /// JSON Structure: Local bundled OGG audio file paths per language
  /// { "om": "audio/om/dh.ogg", "am": "audio/am/ha.ogg" }
  audioPathsI18n       Json           @db.JsonB
  
  visualAssetPath      String         @db.VarChar(255)
  
  /// JSON Structure for canvas/game mechanics:
  /// - TRACING: { "svgPath": "M10 80 Q 52.5 10, 95 80", "waypoints": [{"x":10,"y":80}, ...] }
  /// - ARITHMETIC: { "operands": [3, 4], "operator": "+", "options": [5, 7, 8] }
  /// - BLOCK_CODING: { "availableBlocks": ["move_forward", "repeat_3"], "targetGrid": [2, 4] }
  interactionPayload   Json           @db.JsonB
  
  /// JSON Structure: Expected phonetic target strings for Sherpa-ONNX CTC scoring
  /// { "om": "dha", "am": "ሀ", "en": "ha" }
  phoneticTargetI18n   Json?          @db.JsonB

  // Relations
  lesson               Lesson         @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  activityLogs         LearningActivityLog[]

  @@index([lessonId, itemOrder])
  @@index([conceptKey])
  @@map("learning_items")
}

// -----------------------------------------------------------------------------
// ADAPTIVE MASTERY & SYNC LOGGING
// -----------------------------------------------------------------------------

/// Modified SM-2 Spaced-Repetition tracking state per child, concept, and language
model ChildConceptMastery {
  id               String       @id @default(uuid()) @db.Uuid
  childId          String       @db.Uuid
  conceptKey       String       @db.VarChar(128)
  languageCode     LanguageCode
  attemptsCount    Int          @default(0)
  correctCount     Int          @default(0)
  masteryScore     Float        @default(0.0) // Value range 0.00 to 1.00
  easinessFactor   Float        @default(2.50) // SM-2 Easiness Factor (EF)
  intervalMinutes  Int          @default(0) // Spaced repetition interval
  nextReviewAt     DateTime     @default(now()) @db.Timestamptz(6)
  lastLessonType   LessonType?
  updatedAt        DateTime     @updatedAt @db.Timestamptz(6)

  // Relations
  child            ChildProfile @relation(fields: [childId], references: [id], onDelete: Cascade)

  @@unique([childId, conceptKey, languageCode])
  @@index([childId, nextReviewAt])
  @@map("child_concept_masteries")
}

/// Append-only activity evaluation log generated client-side with UUIDv7
model LearningActivityLog {
  /// UUIDv7 generated by client for temporal ordering and server deduplication
  id                 String       @id @db.Uuid
  childId            String       @db.Uuid
  lessonId           String       @db.Uuid
  learningItemId     String       @db.Uuid
  languageCode       LanguageCode
  isCorrect          Boolean
  pronunciationScore Float?       // Sherpa-ONNX confidence output (0.00 to 1.00)
  responseLatencyMs  Int
  timeSpentMs        Int
  completedAtDevice  DateTime     @db.Timestamptz(6)
  syncedAtServer     DateTime     @default(now()) @db.Timestamptz(6)

  // Relations
  child              ChildProfile @relation(fields: [childId], references: [id], onDelete: Cascade)
  lesson             Lesson       @relation(fields: [lessonId], references: [id], onDelete: Cascade)
  learningItem       LearningItem @relation(fields: [learningItemId], references: [id], onDelete: Cascade)

  @@index([childId, completedAtDevice])
  @@map("learning_activity_logs")
}

// -----------------------------------------------------------------------------
// SCENE EXPLORER (MODULE 4 INTERACTIVE DICTIONARY)
// -----------------------------------------------------------------------------

/// Master definition for Interactive Scene Explorer object mappings
model SceneObjectDictionary {
  id              String       @id @default(uuid()) @db.Uuid
  sceneSlug       String       @db.VarChar(128) // e.g., "ethiopian_market", "axum_park"
  objectKey       String       @db.VarChar(128) // e.g., "jebena", "injera", "nile_crocodile"
  
  /// JSON Structure: Normalized relative coordinates [x, y, width, height]
  /// { "x": 0.25, "y": 0.40, "w": 0.15, "h": 0.20 }
  boundingBoxJson Json         @db.JsonB
  
  /// JSON Structure: Localized names { "om": "Jabana", "am": "ጀበና", "en": "Coffee Pot" }
  labelsI18n      Json         @db.JsonB
  
  /// JSON Structure: Phonetic guide { "om": "Jah-bah-nah", "am": "Je-be-na" }
  phoneticsI18n   Json         @db.JsonB
  
  /// JSON Structure: Audio file mappings { "om": "audio/scene/om_jebena.ogg", ... }
  audioPathsI18n  Json         @db.JsonB
  
  createdAt       DateTime     @default(now()) @db.Timestamptz(6)

  @@unique([sceneSlug, objectKey])
  @@map("scene_object_dictionaries")
}

// -----------------------------------------------------------------------------
// SUBSCRIPTIONS & PAYMENT AUDITING
// -----------------------------------------------------------------------------

/// Parent subscription state supporting domestic mobile money and diaspora payment rails
model Subscription {
  id                 String             @id @default(uuid()) @db.Uuid
  parentId           String             @db.Uuid
  provider           PaymentProvider
  status             SubscriptionStatus @default(PENDING)
  externalTxRef      String?            @unique @db.VarChar(255) // Telebirr, Chapa, Stripe ID
  planIdentifier     String             @db.VarChar(64) // e.g., "monthly_etb", "annual_usd"
  currency           String             @db.Char(3) // "ETB" or "USD"
  amountPaid         Decimal            @db.Decimal(10, 2)
  currentPeriodStart DateTime           @db.Timestamptz(6)
  currentPeriodEnd   DateTime           @db.Timestamptz(6)
  canceledAt         DateTime?          @db.Timestamptz(6)
  createdAt          DateTime           @default(now()) @db.Timestamptz(6)
  updatedAt          DateTime           @updatedAt @db.Timestamptz(6)

  // Relations
  parent             ParentAccount      @relation(fields: [parentId], references: [id], onDelete: Cascade)
  webhookEvents      PaymentWebhookEvent[]

  @@index([parentId, status])
  @@map("subscriptions")
}

/// Raw audit table for all incoming financial gateway webhooks
model PaymentWebhookEvent {
  id             String          @id @default(uuid()) @db.Uuid
  subscriptionId String?         @db.Uuid
  provider       PaymentProvider
  eventId        String          @unique @db.VarChar(255) // External event unique ID
  
  /// Raw JSON request payload preserved for audit verification
  payloadJson    Json            @db.JsonB
  
  processed      Boolean         @default(false)
  processingError String?        @db.Text
  receivedAt     DateTime        @default(now()) @db.Timestamptz(6)

  // Relations
  subscription   Subscription?   @relation(fields: [subscriptionId], references: [id], onDelete: SetNull)

  @@map("payment_webhook_events")
}
```

---

# **4\. Client-Side Offline SQLite Schema & Adaptive Engine**

## **4.1 Client DDL (React Native `expo-sqlite` \+ Drizzle ORM)**

The local mobile database mirrors a subset of the server domain model, handling execution and queuing without a backend connection.

```
-- Track installed offline content packages and validation status
CREATE TABLE IF NOT EXISTS local_downloaded_packs (
    id TEXT PRIMARY KEY NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    version INTEGER NOT NULL,
    local_path TEXT NOT NULL,
    checksum_sha256 TEXT NOT NULL,
    is_verified INTEGER NOT NULL DEFAULT 0,
    installed_at_epoch INTEGER NOT NULL
);

-- Offline caching of lessons extracted from content packages
CREATE TABLE IF NOT EXISTS local_lessons (
    id TEXT PRIMARY KEY NOT NULL,
    pack_id TEXT NOT NULL,
    sequence_order INTEGER NOT NULL,
    lesson_type TEXT NOT NULL,
    title_i18n_json TEXT NOT NULL,
    star_reward INTEGER NOT NULL DEFAULT 5,
    FOREIGN KEY (pack_id) REFERENCES local_downloaded_packs(id) ON DELETE CASCADE
);

-- Offline interactive steps and interaction payloads
CREATE TABLE IF NOT EXISTS local_learning_items (
    id TEXT PRIMARY KEY NOT NULL,
    lesson_id TEXT NOT NULL,
    item_order INTEGER NOT NULL,
    concept_key TEXT NOT NULL,
    prompt_i18n_json TEXT NOT NULL,
    audio_paths_i18n_json TEXT NOT NULL,
    visual_asset_path TEXT NOT NULL,
    interaction_payload_json TEXT NOT NULL,
    phonetic_target_i18n_json TEXT,
    FOREIGN KEY (lesson_id) REFERENCES local_lessons(id) ON DELETE CASCADE
);

-- On-device SM-2 spaced repetition state engine
CREATE TABLE IF NOT EXISTS local_concept_mastery (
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
);

-- Atomic outbox queue for network sync dispatch
CREATE TABLE IF NOT EXISTS sync_outbox (
    id TEXT PRIMARY KEY NOT NULL, -- UUIDv7
    entity_type TEXT NOT NULL,   -- e.g., 'ACTIVITY_LOG', 'MASTERY_UPDATE'
    entity_id TEXT NOT NULL,
    operation TEXT NOT NULL,     -- 'INSERT', 'UPDATE'
    payload_json TEXT NOT NULL,
    created_at_epoch_ms INTEGER NOT NULL,
    retry_count INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'PENDING' -- 'PENDING', 'PROCESSING', 'FAILED'
);

CREATE INDEX IF NOT EXISTS idx_outbox_status_created ON sync_outbox(status, created_at_epoch_ms);
CREATE INDEX IF NOT EXISTS idx_mastery_review ON local_concept_mastery(child_id, next_review_epoch);
```

## **4.2 Modified SM-2 Adaptive Scheduler (TypeScript Implementation)**

When a child fails an item (e.g., inaccurate tracing or mispronounced speech), the scheduling engine adjusts the concept's Easiness Factor (EF) and re-queues it into a different exercise format within a 10-minute window.

```
export interface SM-2Input {
  childId: string;
  conceptKey: string;
  languageCode: 'OM' | 'AM' | 'EN';
  isCorrect: boolean;
  score: number; // Normalized quality metric 0.0 to 1.0 (0.0 = total fail, 1.0 = perfect)
  currentLessonType: 'TRACING' | 'ARITHMETIC' | 'READING_ALOUD' | 'QUIZ_PUZZLE';
}

export interface MasteryState {
  attemptsCount: number;
  correctCount: number;
  masteryScore: number;
  easinessFactor: number;
  intervalMinutes: number;
  nextReviewAtEpoch: number;
  recommendedLessonType: string;
}

export class OfflineAdaptiveScheduler {
  private static readonly LESSON_TYPE_ROTATION: Record<string, string[]> = {
    TRACING: ['QUIZ_PUZZLE', 'SCENE_TAP', 'TRACING'],
    READING_ALOUD: ['QUIZ_PUZZLE', 'TRACING', 'READING_ALOUD'],
    ARITHMETIC: ['QUIZ_PUZZLE', 'STEM_SIM', 'ARITHMETIC'],
    QUIZ_PUZZLE: ['TRACING', 'READING_ALOUD', 'QUIZ_PUZZLE'],
  };

  /**
   * Calculates modified SM-2 spaced repetition values offline.
   */
  public static calculateNextReview(
    currentState: MasteryState | null,
    input: SM-2Input
  ): MasteryState {
    const nowEpochMs = Date.now();
    
    // Default initial state if concept is brand new
    let ef = currentState?.easinessFactor ?? 2.50;
    let attempts = (currentState?.attemptsCount ?? 0) + 1;
    let correct = (currentState?.correctCount ?? 0) + (input.isCorrect ? 1 : 0);
    let interval = currentState?.intervalMinutes ?? 0;

    // Map float score (0.0 - 1.0) to standard SM-2 quality grade q (0 to 5)
    const q = Math.round(input.score * 5);

    if (q < 3) {
      // FAILED REPETITION: Immediate re-queue within 10 minutes
      interval = 10;
      
      // Decrease Easiness Factor (EF) based on standard formula, floor at 1.30
      ef = Math.max(1.30, ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    } else {
      // SUCCESSFUL REPETITION: Calculate expanding intervals
      if (interval === 0) {
        interval = 1440; // 1 Day (in minutes)
      } else if (interval === 10 || interval === 1440) {
        interval = 8640; // 6 Days (in minutes)
      } else {
        interval = Math.round(interval * ef);
      }
      
      // Increase or adjust EF based on performance
      ef = Math.max(1.30, ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    }

    // Determine alternative exercise format for the failed concept
    const recommendedLessonType = input.isCorrect
      ? input.currentLessonType
      : this.rotateExerciseFormat(input.currentLessonType);

    // Calculate overall composite mastery score (0.00 to 1.00)
    const calculatedMastery = Math.min(1.0, Math.max(0.0, (correct / attempts) * (ef / 2.50)));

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

  private static rotateExerciseFormat(currentType: string): string {
    const options = this.LESSON_TYPE_ROTATION[currentType] || ['QUIZ_PUZZLE'];
    return options[Math.floor(Math.random() * options.length)];
  }
}
```

---

# **5\. Security, Child Privacy & Deployment Operations**

## **5.1 COPPA & Google Play Families Compliance Architecture**

* **Zero Third-Party Ad SDK Integration**: The production build scripts programmatically strips out all tracking and advertising dependencies. No user profile identifiers are exposed to external telemetry services.  
* **Transient Audio Buffer Processing**: Native microphone audio consumed by the Tier 2 `Sherpa-ONNX` C++ runtime exists exclusively in volatile C++ memory buffers (`std::vector<float>`). Audio buffers are cleared immediately following inference execution. Audio stream data is never persisted to client storage or transmitted off-device unless explicit parent consent is enabled for cloud diagnosis.  
* **Encrypted Storage Layer**: Local SQLite database storage is encrypted via SQLCipher using keys stored within the native device secure enclave (Keychain on iOS, Keystore on Android).  
* **Math-Gated Parental Verification**: Access to financial configuration, outbound web URLs, and platform settings is protected by a dynamic modal requiring resolution of a multi-step mental arithmetic prompt, preventing accidental child interaction.

## **5.2 Database Migration & Schema Evolution Strategy**

```
                          DEVELOPMENT WORKFLOW
                       +------------------------+
                       | Edit schema.prisma     |
                       +-----------+------------+
                                   |
                                   v
                       +------------------------+
                       | prisma migrate dev     |
                       +-----------+------------+
                                   |
                                   v
                       +------------------------+
                       | Commit Migration SQL   |
                       +------------------------+

                          PRODUCTION CI/CD PIPELINE
+---------------------------------------------------------------------------+
|                                                                           |
|  [ CI/CD Pipeline ]                                                       |
|          |                                                                |
|          v                                                                |
|  [ Build Native Container ]                                               |
|          |                                                                |
|          v                                                                |
|  [ Execute Migration ] ---> ( prisma migrate deploy )                     |
|                                       |                                   |
|                                       v                                   |
|                             +-------------------+                         |
|                             | PostgreSQL 16 DB  |                         |
|                             +-------------------+                         |
|                                       ^                                   |
|                                       |                                   |
|  [ Zero-Downtime Rollout ] -----------+                                   |
|  ( Rolling Container Update on NestJS Gateway Node Cluster )              |
|                                                                           |
+---------------------------------------------------------------------------+
```

1. **Local Development Phase**: Developers modify `schema.prisma` and generate declarative migration scripts via:

```
npx prisma migrate dev --name <migration_description>
```

   This updates local PostgreSQL instances and regenerates the typed Prisma Client.

   

2. **Production Deployment Pipeline**: Schema migrations are decoupled from application startup code to prevent concurrency locks across multiple API nodes. Automated CI/CD pipelines run migrations before container updates:

```
npx prisma migrate deploy
```

3. **Non-Breaking Schema Evolution Rules**:  
   * Columns added to production tables must be optional (`?`) or provide a clear `@default(...)` value.  
   * Renaming columns requires a dual-phase migration (Add New Column \$\\rightarrow\$ Dual Write \$\\rightarrow\$ Backfill Data \$\\rightarrow\$ Deprecate Old Column) to guarantee continuous availability for existing mobile clients running older app versions.

## **5.3 Infrastructure Topology & Cloudflare R2 Deployment**

```
[ Mobile Clients (iOS / Android) ]
        |
        |--- (Download 15-25 MB Content Packs via HTTPS)
        |    +-------------------------------------------------------------+
        |    | Cloudflare R2 Global Edge CDN                               |
        |    | (SHA-256 Verified Static Bundles: OGG, Assets, SQLite Seed) |
        |    +-------------------------------------------------------------+
        |
        |--- (Sync Outbox Deltas / Authenticated REST Calls)
             +-------------------------------------------------------------+
             | Cloudflare DNS & WAF Layer                                  |
             +------------------------------+------------------------------+
                                            |
                                            v
             +-------------------------------------------------------------+
             | Containerized NestJS API Gateway Cluster                    |
             | (Hosted on AWS ECS Fargate / Railway Infrastructure)        |
             +--------------+-------------------------------+--------------+
                            |                               |
                            v                               v
             +------------------------------+  +---------------------------+
             | Primary PostgreSQL 16 DB     |  | Redis Cluster             |
             | (Managed RDS / DB Cluster)   |  | (Session & Audio Cache)   |
             +------------------------------+  +---------------------------+
```

* **API Service Deployment**: The NestJS application runs as stateless Docker containers hosted on AWS ECS Fargate or Railway, scaling horizontally based on incoming HTTP request metrics.  
* **Content Bundle Provisioning**: Content packages are compressed into binary archives containing localized asset trees and SQLite seed files. Packages are signed and pushed to Cloudflare R2 buckets. Global distribution is handled via Cloudflare's edge CDN, minimizing egress transfer costs and delivering high download speeds across East Africa.

