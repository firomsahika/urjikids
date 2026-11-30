# **Product Requirements Document (PRD) v3.0: UrjiiKids — Complete Product & LLM-Executable Engineering Specification**

# **1\. Executive Summary, Brand Identity & Strategic Positioning**

## **1.1 Product Naming & Brand Identity**

**Official Product Name:** UrjiiKids  
**Store Subtitle & Title:** UrjiiKids: Smart Trilingual Learning — Afaan Oromo, Amharic & English  
**Brand Origin & Mascot System:** The platform name originates from *Urjii*, the Afaan Oromo word for "Star", establishing a direct connection to the platform's core star-based reward progression. The brand experience is anchored by **Urjii the Guiding Star Explorer**, an animated star companion who accompanies children through lessons, quests, and mini-games. As learners accumulate star points, they unlock interactive regional Ethiopian wildlife companions—including a Gelada baboon, an Ethiopian wolf pup, and a lion cub—customizable with traditional cultural attire such as Habesha Kemis, Kuta, and traditional Oromo outfits.

## **1.2 Strategic Problem Context & Market Imperative**

Young children aged 4–12 across urban and peri-urban Ethiopian households, alongside diaspora families globally, consume hours of uncurated, passive digital media daily via TikTok feeds and video streaming. Legacy localized mobile platforms—such as Qubee Kids, Askuala Educational Games, Lijoch, and Koko—offered early digital alphabet cards but suffer from five fundamental structural failures:

* **Single-Language Silos:** Legacy applications restrict users to isolated language tracks. Apps focusing on Afaan Oromo lack Amharic scripts; Amharic applications exclude Afaan Oromo; and none provide a functional, real-time trilingual bridge across Afaan Oromo, Amharic, and English.  
* **Zero Voice & Speech AI Pronunciation Scaffolding:** Existing tools rely exclusively on static pre-recorded audio playback, providing zero automated phonetic feedback or speech verification when children practice reading aloud.  
* **The "Age-7 Cliff":** Current software caters primarily to ages 3–6 with basic tracing and single-digit counting. Children aged 7–12 are completely abandoned, lacking localized visual block coding, applied logic, or STEM laboratories.  
* **Static Repetition & Non-Adaptive Modules:** Present platforms enforce linear lesson progressions without automated error tracking, forgetting-curve analytics, or adaptive spaced repetition to address specific skill deficits.  
* **Weak Game Retention Loops:** Software lacks avatar progression, streak mechanics, and dopamine-safe game loops required to compete against short-form video streaming.

## **1.3 Strategic Thesis**

UrjiiKids consolidates early-grade literacy, voice-guided reading verification, localized visual block coding, and interactive Ethiopian STEM laboratories into a unified, 100% offline-first application engineered with React Native JSI, Skia GPU rendering, and quantized on-device speech processing.

# **2\. Competitive Gap Matrix & Core Functional Moats**

The matrix below summarizes the architectural and functional moats of UrjiiKids relative to incumbent educational applications:

| Feature / Dimension | Qubee Kids | Askuala Games | Lijoch | Koko | UrjiiKids |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **Language Bridge** | Afaan Oromo Only | Amharic / English | Amharic Only | English / Amharic | **Full 3-Way Bridge (Afaan Oromo \+ Amharic \+ English)** |
| **Edge Voice AI Coach** | None (Static Audio) | None | None | None | **On-Device Sub-120ms Phoneme Speech Coach** |
| **Target Age Span** | Ages 3–6 | Ages 4–7 | Ages 3–6 | Ages 4–7 | **Ages 4–12 (KG to Upper Primary Tiered Span)** |
| **STEM & Block Coding** | None | Basic Math | None | None | **Localized Block Coding & Ethiopian STEM Labs** |
| **Adaptive Engine** | Linear Content | Fixed Progression | Static Levels | Linear Content | **Modified SM-2 Spaced-Repetition Scheduler** |
| **Offline Architecture** | Partial Offline | Offline Supported | Offline Supported | Online Dependent | **100% Offline Execution with Delta Cloud Sync** |

# **3\. Complete Functional Product Specifications**

## **3.1 Onboarding, Profile & Parental Gate**

**Child Profile Selector Flow:** Upon initial app launch, the platform opens a zero-text visual avatar selection grid. Up to 4 child profiles are supported per account. Each profile stores:

* **Age Tier Tag:** Explorer (Ages 4–6), Builder (Ages 7–9), or Innovator (Ages 10–12).  
* **Primary Learning Language:** Qubee Afaan Oromo (om), Amharic Fidel (am), or English (en).  
* **Bridge Language:** Secondary language active for parallel audio and subtitle toggles.

**Math-Locked Parental Gate Specifications:** Accessing account settings, daily screen-time limits, offline package management, or payment settings triggers a randomized arithmetic gate (e.g., "Calculate: 14 \+ 9 \= ?"). The input screen requires entering the correct integer within 15 seconds. Failed attempts lock out access for 60 seconds.  
**Screen-Time Management System:** Parents can configure hard daily usage limits (20 min, 30 min, or 45 min). When the active session countdown hits 00:00, interactive games freeze, and a full-screen sleeping Urjii mascot animation triggers with soft lullaby audio, informing the child that Urjii is resting until tomorrow.

## **3.2 Module 1: Trilingual Interactive Tracing & Script Mastery (Ages 4–6)**

**Supported Character Sets:**

* **Qubee Afaan Oromo:** All 33 characters including Latin uppercase/lowercase paths and localized digraphs (ch, dh, ny, ph, sh).  
* **Amharic Fidel (አቡጊዳ):** All 33 primary letter families across their 7 vowel order variations (Ge'ez, Ka'eb, Sals, Ra'eb, Hamis, Sadis, Sab'e), totaling 231 distinct vector paths.  
* **English Script & Numerals:** Letters A–Z (uppercase/lowercase) and numbers 1–100.

**Canvas Interaction & Path Validation Rules:** The tracing interface utilizes Skia GPU vector rendering. An animated glowing star guides the child along stroke waypoints. Touch-path validation rules enforce:

* **Start-Point Verification:** Touch input must originate within a 24pt radius of Waypoint 1\.  
* **Sequential Waypoint Traversal:** Touch inputs must intersect intermediate waypoints in sequence.  
* **Coverage Threshold:** Total path coverage must reach \>= 80% with a snap-to-stroke tolerance margin of 16pt to accommodate young motor skills.

**Reinforcement & Correction Loop:** Upon successful path completion, the screen displays a vector particle confetti burst, plays a traditional Kebero drum/Krar chime, awards \+5 Urjii Stars, and launches a trilingual example word card (e.g., "L — Leenca / አንበሳ / Lion"). Out-of-bounds strokes or aborted traces trigger a soft visual bounce and encouraging audio prompt ("Irra deebi'ii yaali\! / እንደገና ሞክር\! / Try again\!").

### **3.2.1 Independent Freehand Homework & Classwork Writing Board (Ages 5–12)**

To bridge guided dot-tracing into genuine school-style penmanship, UrjiiKids includes a **Homework / Classwork Writing Board**:

* **Look-and-Write Split Canvas:** A reference chalkboard at the top displays the target model (without dotted guides), while the bottom half provides a ruled school-notebook writing pad.
* **4-Stage Writing Progression:**
  1. **Letters & Numerals:** Independent freehand writing of Qubee, Amharic Fidel, English A–Z, and numbers 1–100.
  2. **Simple Words:** Copying 3–5 letter words (e.g., *Buna / ቡና / Coffee*, *Mana / ቤት / House*).
  3. **Short Sentences:** Writing complete trilingual sentences on lined paper (e.g., *Ani barataa dha / እኔ ተማሪ ነኝ / I am a student*).
* **AI Penmanship & Stroke Evaluation:** Evaluates stroke count, bounding-box proportion, and baseline alignment locally, awarding stars for neatness or offering gentle visual/audio guidance ("Keep letters on the baseline!").

## **3.3 Module 2: Gamified Arithmetic, Colors & Shapes (Ages 4–8)**

**Concrete Visual Counting Engine:** Math concepts introduce tactile objects before numeric symbols. Children touch and drag Ethiopian items—such as fresh mangoes, injera rolls, coffee beans, and Nyala antelopes—into target counting baskets.  
**Progressive Operation Levels:**

* **Level 1 (Ages 4–5):** Concrete counting 1–10 and single-digit visual addition (+1, \+2).  
* **Level 2 (Ages 6–7):** Addition and subtraction up to 20 using split number trees and tens-frames.  
* **Level 3 (Ages 7–8):** Multiplication array grids (e.g., 3 x 4 coffee plants) and equal-sharing division puzzles.

**Color & Geometry Quests:** Interactive sorting games teach primary/secondary colors and 2D/3D shapes (triangles, cubes, spheres) by building traditional Ethiopian architecture and weaving patterns.

## **3.4 Module 3: Sensory Mini-Games & Adaptive Reinforcement Engine**

**Mini-Game Specifications:**

* **Phonics Balloon Pop:** Audio plays a target phoneme or number; floating vector balloons contain candidate letters. Popping correct balloons awards stars.  
* **Ethiopian Wildlife & Sound Quiz:** Children listen to animal vocalizations or traditional instrument audio (Krar, Masinko, Washint) and select the corresponding card labeled in the active trilingual script.  
* **Drag-and-Drop Vocabulary Puzzles:** Matching localized words to illustrations across split canvas cards.  
* **Urjii Star Runner:** An arcade-style horizontal runner where the avatar jumps to collect target letters or arithmetic answers while avoiding non-matching symbols.

**Modified SM-2 Spaced-Repetition Engine:** The local database records every attempt with timestamps, response latency, and accuracy flags. Each learning item maintains an Easiness Factor (EF) initialized at 2.5. Items answered incorrectly or with latency \> 4.0s drop in EF and are re-queued within 10 minutes inside a different mini-game format until mastery (\>85% accuracy across 3 distinct sessions) is registered.

## **3.5 Module 4: True Trilingual Bridge & Scene Explorer (Ages 4–12)**

**Persistent Trilingual Control Pill:** A persistent UI pill selector \[OM \| አማ \| EN\] is anchored at the top-right header of all screens. Toggling instantly changes the active interface font, audio voice actor, and text script without reloading state.  
**Interactive Scene Environments:** High-resolution vector scenes depict native environments (Burayu & Addis Ababa Open Markets, Oromia Coffee Farms, Primary Classrooms, Bale Mountains National Park, and Home Kitchens). Tapping any object within a scene freezes background motion, displays a 3D focus vector, and opens a trilingual card rendering the item's name in Qubee Afaan Oromo, Amharic Fidel, and English, complete with phonetic audio triggers.

## **3.6 Module 5: Progressive AI Reading & Pronunciation Assistant (Ages 5–12)**

**3-Stage Read-Aloud Ladder:** Structured reading practice that builds confidence step by step:
1. **Stage 1 — Letters & Phonemes:** Reading individual Qubee digraphs (`Dh`, `Ny`, `Ch`), Amharic Fidel families (`ሀ`, `ለ`, `አ`), and English phonics aloud.
2. **Stage 2 — Simple Words:** Reading everyday vocabulary words with syllable breakdown.
3. **Stage 3 — Sentences & Karaoke Stories:** Displays graded Ethiopian folklore and science narratives. As studio audio plays, target words highlight in sync with the narration speed.

**On-Device Speech Evaluation Workflow:**

* **Microphone Capture:** Tapping the mic button records the child's voice via a 16kHz mono PCM stream.  
* **Quantized Edge Scoring:** An embedded Sherpa-ONNX C++ engine processes acoustic frames locally against pre-packaged Afaan Oromo and Amharic int8 CTC models under 120ms latency.  
* **Visual Phoneme Feedback:** Accurately pronounced words transition to vibrant green. Mispronounced words highlight in gentle warm amber. Tapping an amber word triggers slow, syllabified native pronunciation for instant practice.

## **3.7 Module 6: Contextual Ethiopian STEM Labs (Ages 7–12)**

**Lab 1: Hydroelectricity & Renewable Energy Physics:** An interactive physics simulation of the Grand Ethiopian Renaissance Dam (GERD). Children adjust water flow sliders, observe turbine rotation RPM, and route electrical voltage to urban lighting grids while balancing solar panel angle controls.  
**Lab 2: Agricultural Botany & Ecology:** Simulates the growth cycles of Coffea arabica and Ensete ventricosum (False Banana). Users manage soil moisture, nitrogen levels, terracing angles for erosion prevention, and track seasonal Rift Valley rainfall patterns.  
**Lab 3: Human Body & Nutrition Lab:** Drag-and-drop organ puzzles and nutritional balance simulators mapping local foods (teff grain, legumes, fruits) to metabolic energy outputs.

## **3.8 Module 7: Localized Visual Block Coding & Logic Math (Ages 8–12)**

**Trilingual Block IDE Specifications:** A Scratch-style magnetic drag-and-drop workspace supporting native code syntax across three languages:

* **Motion Blocks:** \[Tarkaanfii 3 fuulduratti deemi\] / \[3 እርምጃ ወደፊት ሂድ\] / \[Move 3 steps forward\]  
* **Loop Blocks:** \[Irra deddeebi'i (4)\] / \[ድገም (4)\] / \[Repeat (4)\]  
* **Conditional Blocks:** \[Yoo dhagaa argite \-\> Utaali\] / \[ድንጋይ ካየህ \-\> ዝለል\] / \[If rock ahead \-\> Jump\]

**Algorithmic Puzzle Quests:** Includes 50+ progressive puzzle stages where children program Urjii or a lion cub sprite to navigate complex mazes, solve pattern sequences, build bridges, and evaluate fraction gates.

## **3.9 Module 8: AI Conversational Speaking Coach — Greetings & Dialogue (Ages 4–12)**

**Interactive Spoken Language Tutor:** Children practice real spoken conversation with **Urjii AI** in their chosen target language (**Afaan Oromo**, **Amharic**, or **English**).

* **Guided Dialogue Progression:**
  * **Level 1 — Greetings & Polite Phrases:** *Akkam jirta? / Nagaa koo ti!* (OM), *ሰላም ነህ? / ደህና ነኝ!* (AM), *Hello, how are you? / I am fine, thank you!* (EN).
  * **Level 2 — Introductions & Family:** Stating name, age, and family members in full spoken sentences.
  * **Level 3 — Everyday Scenarios:** Ordering food at a market, asking for help at school, and describing animals.
* **Speak-and-Correct Loop:** Urjii speaks first with native audio; the child taps the mic and replies. On-device Sherpa-ONNX + Tier 3 Addis AI evaluates pronunciation and phrasing, gently correcting mistakes ("Almost! Say *Na-gaa koo ti* slowly") and celebrating fluent responses with +5 Urjii Stars.

## **3.10 Module 9: Listening & Audio Memory Lab (Ages 4–12)**

**Ear-Training & Recall Mechanics:** Strengthens auditory attention and working memory without visual text crutches during the listening phase.

* **Step 1 — Listen Only:** Text is hidden while Urjii plays a spoken word sequence, rhythmic sound pattern, or short 2-sentence story.
* **Step 2 — Memorize & Recall:** Visual cards or sequence tiles appear; the child must tap the exact sequence or answer a comprehension question purely from what they heard and memorized.
* **Adaptive Difficulty:** Starts with 2-word recall (ages 4–6) and scales to 4-item sequences and short story comprehension (ages 7–12).

# **4\. Technical Architecture & Tech Stack Blueprint**

## **4.1 Frontend Architecture (React Native \+ TypeScript)**

**Framework & Core Runtime:** React Native (New Architecture / JSI enabled) with Expo SDK (Prebuild / Development Builds) and strict TypeScript.  
**60fps Graphics, Tracing & Animation Stack:**

* **@shopify/react-native-skia:** Hardware-accelerated GPU canvas powering vector tracing paths, collision detection, confetti particle emitters, and STEM physics simulations.  
* **react-native-reanimated (v4+) & react-native-gesture-handler:** UI-thread touch gestures, drag-and-drop block coding physics, tactile button bounces, and route transitions.  
* **lottie-react-native:** Vector animations for Urjii and animal mascots.

**Offline Storage & Database Engine:**

* **expo-sqlite (with Drizzle ORM):** Encrypted local relational database storing offline curriculum packs, SM-2 mastery schedules, profile logs, and the outbox sync queue.  
* **react-native-mmkv:** Synchronous key-value storage for quick configuration state, language preferences, and screen-time timers.  
* **expo-file-system & expo-av:** Asset package management handling modular 15–25 MB zip bundles (OGG/Opus audio \+ SVG assets).

**Edge Voice Processing Stack:** Native TurboModule wrappers linking Sherpa-ONNX int8 binaries with PCM microphone streams from react-native-audio-api.  
**Navigation & State Stack:** expo-router (typed file-based navigation), zustand (client state), and @tanstack/react-query (cloud data fetching).

## **4.2 Backend, Database & AI Cloud Stack**

**API Application Server:** Node.js microservices built with NestJS and strict TypeScript validation schemas.  
**Database & Data Pipeline:** PostgreSQL 16 managed via Prisma ORM. Redis provides session caching, rate limiting, and response caching for cloud services.  
**Cloud AI Integration (Addis AI Stack):** Server-side orchestration proxy connecting to Addis Scribe Streaming (STT), Addis Voices 2 (TTS), and Addis-Aleph-1 for online dynamic story generation and advanced pronunciation analytics.  
**CDN & Storage:** Cloudflare R2 hosting versioned, SHA-256 verified curriculum content bundles.  
**Payment Gateway Integrations:** Chapa API and Telebirr SDK for Ethiopian ETB payments; Stripe and RevenueCat (Apple IAP / Google Play Billing) for global diaspora transactions.

## **4.3 Monorepo Architecture Layout**

The repository structure is organized as follows:

```
urjiikids-monorepo/
├── apps/
│   ├── mobile/                   # React Native Expo Mobile App
│   │   ├── src/
│   │   │   ├── app/              # expo-router file-based routes
│   │   │   ├── components/       # UI components (Skia canvas, Tracing, IDE)
│   │   │   ├── engine/           # SM-2 scheduler, Sherpa-ONNX speech bridge
│   │   │   └── db/               # Drizzle ORM schemas & SQLite migrations
│   └── api/                      # NestJS Backend API Server
│       ├── src/
│       │   ├── modules/          # Auth, Sync, Billing, AI Proxy
│       │   └── prisma/           # schema.prisma models
└── packages/
    ├── shared-types/             # Zod validation schemas & i18n dictionaries
    └── curriculum-builder/       # CLI tool compiling JSON lessons into SQLite packs
```

## **4.4 Non-Functional Requirements & Child Safety**

* **Target Device Baseline:** Android 8.0+ (API level 26\) with 2GB RAM; base APK size \< 45 MB; cold start time \< 2.5 seconds.  
* **Offline Autonomy:** 100% of core learning modules operate without an active network connection.  
* **Privacy & Compliance:** Full compliance with COPPA and Google Play Families Policies. Zero third-party ad networks or analytics tracking SDKs. Audio buffers for speech scoring are processed transiently in volatile device memory and discarded immediately.

# **5\. Dual-Market Business Model & Execution Roadmap**

## **5.1 Cross-Subsidy Monetization Strategy**

* **Global Diaspora Subscription Tier (\$6.99/month or \$49.99/year):** Premium pricing marketed to Ethiopian and Oromo diaspora families across North America, Europe, and the Middle East seeking heritage language fluency. High gross margins directly fund domestic deployments.  
* **Domestic Ethiopia Micro-Subscription Tier (99–199 ETB/month or 499 ETB/term):** Free baseline literacy tracing and counting; premium STEM labs, block coding, and AI reading verification unlocked via accessible mobile payment integration (Telebirr, CBE Birr, Chapa).  
* **Institutional School & NGO Licensing:** B2B tablet software licensing for private K-12 primary schools in Burayu, Addis Ababa, Adama, and Hawassa, supplemented by grant-funded literacy initiatives with international development partners.

## **5.2 3-Phase Execution Roadmap**

* **Phase 1 (Months 1–3) — MVP Core Foundation:** React Native \+ Skia tracing engine, basic math, offline asset pipeline, 3-way language bridge. Beta deployment in Burayu and Addis Ababa across 200 families and 3 partner schools.  
* **Phase 2 (Months 4–6) — Edge AI Reading & Diaspora Launch:** Sherpa-ONNX speech verification, Addis AI cloud orchestration, and global app store release targeting diaspora communities.  
* **Phase 3 (Months 7–12) — STEM, Block Coding & Enterprise Rollout:** Advanced visual block coding IDE, Ethiopian STEM laboratories, and school dashboard portal rollout.

## **5.3 Key Performance Indicators & Benchmarks**

| Metric Domain | Primary Indicator | Target Benchmark | Measurement Method |
| :---- | :---- | :---- | :---- |
| **User Retention** | Retention Rates | D1 \> 55%, D7 \> 35%, D30 \> 22% | Telemetry log sync |
| **Engagement** | Mean Session Duration | 18–25 minutes / day | Local database session logs |
| **Learning Progress** | Module Completion Rate | \> 75% for started modules | SM-2 state tracking |
| **Efficacy** | Concept Mastery Curve | \> 35% accuracy gain over 30 days | Pre/post lesson assessments |
| **Diaspora Monetization** | Conversion Rate | \> 8.5% freemium to paid | Store & Stripe analytics |
| **Domestic Retention** | Telebirr Renewal Rate | \> 60% recurring monthly renewals | Payment gateway webhooks |

