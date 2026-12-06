# Phase 0 — Audit, Planning & Pre-Build Alignment

**Phase Goal:** Establish ground-truth understanding of the Nimo codebase, align product and architectural decisions, and define the execution roadmap before modifying application code.

**Acceptance Criteria:**
- Complete audit of existing journaling, RAG, ExecuTorch, navigation, and persistence code.
- All key architectural decisions aligned with the user.
- Detailed multi-phase implementation plan documented and reviewed.
- Prerequisite refactoring identified before new feature development begins.

---

## Prompt History

### Prompt #1
- **Timestamp:** 2026-12-06 18:56 IST (Asia/Kolkata)
- **Associated Phase:** Phase 0 — Audit, Planning & Pre-Build Alignment
- **Original User Prompt:** `/plan /grill-me I want you to go through the project. the app is about "Journaling with On-device-ai to create personalised experience." But truly i am not sure, how much experience i really created that helps people for journaling. Are we bringing the Basic journal features and how we can take jornaling to new level with on-device-ai or Cloud AI personalised experience".`
- **Summary:**
  Inspected `src/`, `src/db/schema.ts`, `src/lib/ragService.ts`, `src/lib/executorch.ts`, `src/lib/syncEngine.ts`, `src/features/*`, `app.config.ts`, `requirements.md`, and `supabase/migrations/01_sync_schema.sql`. Conducted `/grill-me` interview covering AI strategy, Cloud proxy, core journaling gaps, next-level personalization pillars, navigation unification, and platform/AdMob phasing. Authored `implementation_plan.md` artifact.
- **Actions:**
  - [x] Audited existing codebase and identified implemented vs. stubbed/placeholder areas
  - [x] Aligned product & architecture decisions via interactive interview
  - [x] Created `implementation_plan.md` artifact with 3-phase technical plan
  - [ ] Approved by user for execution
- **Decisions, Scope Boundaries & Missing Requirements:**
  - Adopted **Hybrid Opt-In AI** (On-device default + optional Gemini via Supabase Edge Functions).
  - Prioritized removing `dailyTask` lock, unifying capture into `/compose`, adding Voice-to-Journal, Notebooks/Tags, Hybrid Semantic Search + Garden/Calendar integration, Biometric/PIN lock, and JSON/Markdown Export.
  - Cloud Backup/Sync (`syncEngine.ts`) and AdMob (`requirements.md`) deferred from Phase 1.
- **Files Modified:** Artifact only (`implementation_plan.md`); no workspace code modified.
- **Tests Performed:** None (planning mode).
- **Next Recommended Action:** Review and approve `implementation_plan.md`.

---

### Prompt #2
- **Timestamp:** 2026-12-06 19:29 IST (Asia/Kolkata)
- **Associated Phase:** Phase 0 — Audit, Planning & Pre-Build Alignment
- **Original User Prompt:** `Follow the AGENTS.md always, Give me one feature or refactoring thing that we must do before bringing new build features. Do not implement anything.`
- **Summary:**
  Verified `react-native-executorch` TypeScript exports (`LLMModule` and `SpeechToTextModule` exist imperatively alongside React hooks) and checked for `docs/` workflow tracking. Identified **Centralizing the On-Device AI Runtime into a Single Shared Manager (`LLMModule` singleton + AI Router)** as the #1 mandatory refactoring before building any new AI or journaling features, because `useLLM` is currently instantiated separately in both `NimoAIChat.tsx` and `useReflectionCopilot.ts`. Initialized `docs/AI-WORKFLOW.md` and `docs/workflow/phase-0-audit-and-planning.md` per `AGENTS.md` without modifying any application code.
- **Actions:**
  - [x] Verified `react-native-executorch` type exports (`index.d.ts`) and `docs/` directory state
  - [x] Identified the single critical pre-build refactoring (Singleton AI Runtime / Model Lifecycle)
  - [x] Created `docs/AI-WORKFLOW.md` and `docs/workflow/phase-0-audit-and-planning.md`
  - [ ] No application code modified (`Do not implement anything` respected)
- **Decisions, Scope Boundaries & Missing Requirements:**
  - Strictly avoided editing `src/`, `package.json`, `app.config.ts`, or running builds.
  - Documentation system under `docs/` initialized to comply with `AGENTS.md`.
- **Files Modified:**
  - `docs/AI-WORKFLOW.md` (new)
  - `docs/workflow/phase-0-audit-and-planning.md` (new)
- **Tests Performed:** Verified documentation files exist and match written contents; no app tests run.
- **Next Recommended Action:** Confirm whether to start implementation with the **Singleton AI Runtime & Model Lifecycle Refactoring** as the first step before building new features.

---

### Prompt #3
- **Timestamp:** 2026-12-06 19:35 IST (Asia/Kolkata)
- **Associated Phase:** Phase 0 — Audit, Planning & Pre-Build Alignment
- **Original User Prompt:** `/grill-me /plan In what particular cases, we might going to rewrite it, does it scalable and modular. Do we require to modify or will we modify this again in future, what situations will demand it ?`
- **Summary:**
  Inspected `LLMModule.d.ts`, `types/llm.d.ts`, `src/features/ai/services/aiService.ts`, and `src/lib/executorch.web.ts`. Evaluated scalability, modularity, and concrete future rewrite triggers (engine swaps, RAM contention across LLM/Embeddings/STT, stateful KV-cache vs. stateless background tasks, per-model prompt/JSON differences, and streaming/structured outputs). Started `/grill-me` interview on the AI Runtime architecture without modifying application code.
- **Actions:**
  - [x] Verified `LLMModule` and `LLMConfig` contracts in `react-native-executorch` TypeScript definitions
  - [x] Documented scalability criteria and exact situations that would force future rewrites
  - [x] Updated `docs/AI-WORKFLOW.md` and `docs/workflow/phase-0-audit-and-planning.md`
  - [ ] Complete `/grill-me` questions and author dedicated AI Runtime implementation plan artifact
- **Decisions, Scope Boundaries & Missing Requirements:**
  - Remaining strictly in PLAN mode; no application code modified.
  - Need user decisions on: (1) LLM-only vs. Unified Native Resource Manager (`LLMModule` + `TextEmbeddingsModule` + future `SpeechToTextModule`), (2) execution queue/interrupt policy, and (3) `AIProvider` contract shape (streaming + structured JSON).
- **Files Modified:**
  - `docs/AI-WORKFLOW.md` (updated)
  - `docs/workflow/phase-0-audit-and-planning.md` (appended Prompt #3)
- **Tests Performed:** Verified documentation updates via `read_file`; no app tests run.
- **Next Recommended Action:** Answer the `/grill-me` architectural questions so we can lock down the rewrite-proof AI Runtime plan.

---

### Prompt #3 — Follow-up Design Alignment & Plan Finalization
- **Timestamp:** 2026-12-06 19:38 IST (Asia/Kolkata)
- **Associated Phase:** Phase 0 — Audit, Planning & Pre-Build Alignment
- **Summary:**
  Completed the 4-branch `/grill-me` interview on the AI Runtime refactoring:
  1. Scope: **Unified Native Resource Coordinator** (`LLMModule` + `TextEmbeddingsModule` + future `SpeechToTextModule`).
  2. Concurrency & State: **App-owned history + stateless `generate()` + Priority Preemptive Queue**.
  3. Interface Contract: **Provider-agnostic 3-method `AIProvider`** (`streamText`, `generateText`, `generateStructured<T>`) with per-model stop/template adapters.
  4. Eviction Policy: **Smart RAM-budget + `AppState` background + 3-min idle eviction**.
  Authored dedicated artifact `ai_runtime_architecture_plan.md`.
- **Actions:**
  - [x] Resolved all 4 AI Runtime design branches via `/grill-me`
  - [x] Created `ai_runtime_architecture_plan.md` artifact with architecture diagrams, rewrite-impact matrix, TypeScript interfaces, and verification plan
  - [x] Updated `docs/AI-WORKFLOW.md` and `docs/workflow/phase-0-audit-and-planning.md`
  - [ ] Approved by user to begin refactoring
- **Files Modified:**
  - `docs/AI-WORKFLOW.md` (updated)
  - `docs/workflow/phase-0-audit-and-planning.md` (appended follow-up entry)
  - Artifact: `ai_runtime_architecture_plan.md`
- **Tests Performed:** Verified documentation updates via `read_file`.
- **Next Recommended Action:** Review and approve `ai_runtime_architecture_plan.md` to start implementation.

---

### Prompt #4
- **Timestamp:** 2026-12-06 19:46 IST (Asia/Kolkata)
- **Associated Phase:** Phase 0 — Audit, Planning & Pre-Build Alignment
- **Original User Prompt:** `Always explain in simple terms instead of using jourgons or technical words, what we doing, what we solving and how it impact our app, how it impact users. Pros & cons.`
- **Summary:**
  Recorded the user's communication rule in `docs/AI-WORKFLOW.md` and `docs/workflow/phase-0-audit-and-planning.md`. Re-explained the planned "One Shared AI Brain" refactoring and overall roadmap in plain, jargon-free language covering what we are doing, what problem it solves, app impact, user impact, and honest pros & cons—without modifying any application code.
- **Actions:**
  - [x] Added plain-language explanation rule to `docs/AI-WORKFLOW.md`
  - [x] Logged Prompt #4 in `docs/workflow/phase-0-audit-and-planning.md`
  - [x] Provided simple-terms breakdown (what, why, app impact, user impact, pros & cons)
  - [ ] Awaiting user approval to begin coding the shared AI manager
- **Decisions, Scope Boundaries & Missing Requirements:**
  - All future explanations must avoid technical jargon and clearly state: what we're doing, what problem it solves, app impact, user impact, and pros & cons.
- **Files Modified:**
  - `docs/AI-WORKFLOW.md` (updated)
  - `docs/workflow/phase-0-audit-and-planning.md` (appended Prompt #4)
- **Tests Performed:** Verified documentation updates via `read_file`.
- **Next Recommended Action:** Confirm if you are ready for me to start building the shared AI manager (first code step) or adjust anything in the plan.

---

### Prompt #5
- **Timestamp:** 2026-12-06 19:53 IST (Asia/Kolkata)
- **Associated Phase:** Phase 0 — Audit, Planning & Pre-Build Alignment
- **Original User Prompt:** `Are we giving the support for BYOK, if user selects BYOK or cloudAI. the loading time should be less compare to on-device-ai. Does it flexible to adopt to this.`
- **Summary:**
  Confirmed that the shared AI manager design easily supports BYOK (Bring Your Own Key) alongside Managed Cloud AI and On-Device AI without rewriting any app screens. Updated `ai_runtime_architecture_plan.md` so that choosing BYOK or Managed Cloud completely skips downloading and loading heavy on-device AI files into phone memory, making Chat and Writing ready in milliseconds. Explained in simple terms (what, why, app impact, user impact, pros & cons) with zero code changes.
- **Actions:**
  - [x] Evaluated BYOK + Instant-Ready Cloud path against the planned shared AI manager
  - [x] Updated `ai_runtime_architecture_plan.md` with `cloud_byok` mode and instant-ready bypass
  - [x] Updated `docs/AI-WORKFLOW.md` and `docs/workflow/phase-0-audit-and-planning.md`
  - [ ] Awaiting user approval to begin implementing the shared AI manager
- **Decisions, Scope Boundaries & Missing Requirements:**
  - AI modes expanded to 3 options: On-Device (default), Managed Cloud (app backend), and BYOK (user's own key saved securely on their phone).
  - Choosing BYOK or Managed Cloud bypasses local model downloads and heavy RAM loading for instant startup.
- **Files Modified:**
  - `docs/AI-WORKFLOW.md` (updated)
  - `docs/workflow/phase-0-audit-and-planning.md` (appended Prompt #5)
  - Artifact: `ai_runtime_architecture_plan.md` (updated)
- **Tests Performed:** Verified documentation updates via `read_file`.
- **Next Recommended Action:** Confirm if you want BYOK included right inside the shared AI manager build, and give the go-ahead to start implementation.
