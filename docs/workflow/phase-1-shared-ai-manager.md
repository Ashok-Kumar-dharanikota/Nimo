# Phase 1A — Shared AI Manager & 3-Mode Connection (On-Device, BYOK, Cloud AI)

**Phase Goal:** Replace duplicate screen-local AI loading with one shared AI manager (`aiRouter` + `resourceCoordinator` + `executionQueue`) that prevents double memory usage, lets interactive user actions jump ahead of background work, and supports instant-ready BYOK and Cloud AI modes alongside private On-Device AI.

**Acceptance Criteria:**
- Zero `useLLM` hooks remaining inside UI components (`NimoAIChat.tsx`, `useReflectionCopilot.ts`).
- `ragService.ts` coordinates its embeddings slot through `resourceCoordinator`.
- `useModelStore.ts` safely unloads any loaded LLM before deleting downloaded model files.
- `aiRouter` supports `on_device`, `cloud_byok` (with `expo-secure-store` + MMKV fallback), and `cloud_managed`, skipping heavy local downloads/RAM loads when `cloud_byok` or `cloud_managed` is selected.
- `npx tsc --noEmit`, targeted `eslint`, and unit tests for queue preemption & text cleanup pass.

---

## Prompt History

### Prompt #6
- **Timestamp:** 2026-12-06 19:56 IST (Asia/Kolkata)
- **Associated Phase:** Phase 1A — Shared AI Manager & 3-Mode Connection
- **Original User Prompt:** `Go ahead.`
- **Summary:**
  Verified Expo SDK v56 docs (`expo-secure-store`, `expo-device`, `expo-file-system`, `expo/fetch`) and current Gemini Interactions API docs (`v1beta/interactions`, `store: false`, `step.delta` streaming). Installed `expo-secure-store` and added its plugin to `app.config.ts`. Built the unified shared AI manager under `src/lib/ai/` (`types.ts`, `secretStore.ts`, `textSanitizer.ts`, `modelCatalog.ts`, `resourceCoordinator.ts`, `executionQueue.ts`, `runtimeState.ts`, `providers/executorchProvider.ts`, `providers/geminiCloudProvider.ts`, `providers/heuristicProvider.ts`, `aiRouter.ts`, `aiRouter.web.ts`, `index.ts`). Wired `ragService.ts`, `useModelStore.ts`, `useReflectionCopilot.ts`, and `NimoAIChat.tsx` (adding the On-Device / BYOK / Cloud AI mode switcher and key input). Verified unit tests, full project TypeScript check, and targeted ESLint check.
- **Actions:**
  - [x] Verified Expo SDK v56 docs and Gemini Interactions API docs before writing code
  - [x] Installed `expo-secure-store` and added config plugin to `app.config.ts`
  - [x] Implemented `src/lib/ai/*` shared AI manager, memory coordinator, priority queue, and 3 providers
  - [x] Refactored `src/lib/ragService.ts`, `src/features/ai/hooks/useModelStore.ts`, `src/features/ai/hooks/useReflectionCopilot.ts`, and `src/features/ai/components/NimoAIChat.tsx`
  - [x] Ran unit tests (`ALL_AI_RUNTIME_TESTS_PASSED`), `npx tsc --noEmit` (`TSC_EXIT=0`), and targeted `eslint` (`TARGETED_LINT_EXIT=0`)
  - [ ] Live Android Development Build verification (`npm run android`) pending user device run
- **Decisions, Scope Boundaries & Missing Requirements:**
  - Guarded `expo-secure-store` with `requireOptionalNativeModule('ExpoSecureStore')` + isolated MMKV fallback so existing dev-client APKs do not crash before a native rebuild.
  - Managed Cloud (`cloud_managed`) relies on `EXPO_PUBLIC_SUPABASE_URL/functions/v1/nimo-ai` which will be deployed in the Cloud Boost phase; BYOK (`cloud_byok`) works immediately once the user pastes their own Gemini key.
  - Pre-existing repo lint errors in untouched files (`compose.tsx`, `useOnboarding.ts`, etc.) were left out of scope.
- **Files Modified:**
  - `package.json`, `package-lock.json`, `app.config.ts`
  - `src/lib/ai/types.ts`, `src/lib/ai/secretStore.ts`, `src/lib/ai/textSanitizer.ts`, `src/lib/ai/modelCatalog.ts`, `src/lib/ai/resourceCoordinator.ts`, `src/lib/ai/executionQueue.ts`, `src/lib/ai/runtimeState.ts`, `src/lib/ai/providers/executorchProvider.ts`, `src/lib/ai/providers/geminiCloudProvider.ts`, `src/lib/ai/providers/heuristicProvider.ts`, `src/lib/ai/aiRouter.ts`, `src/lib/ai/aiRouter.web.ts`, `src/lib/ai/index.ts`
  - `src/lib/ragService.ts`
  - `src/features/ai/hooks/useModelStore.ts`
  - `src/features/ai/hooks/useReflectionCopilot.ts`
  - `src/features/ai/components/NimoAIChat.tsx`
- **Tests Performed:**
  - `node --experimental-strip-types .../scratch/test_ai_runtime.ts` → `UNIT_EXIT=0` (`ALL_AI_RUNTIME_TESTS_PASSED`)
  - `npx tsc --noEmit` → `TSC_EXIT=0`
  - `npx eslint src/lib/ai src/lib/ragService.ts src/features/ai/hooks/useModelStore.ts src/features/ai/hooks/useReflectionCopilot.ts src/features/ai/components/NimoAIChat.tsx app.config.ts` → `TARGETED_LINT_EXIT=0` (0 errors, 0 warnings)
  - Full-repo `npm run lint` → 45 pre-existing errors in untouched files (`compose.tsx`, `useOnboarding.ts`, etc.)
  - `npx expo export -p web` → `WEB_EXPORT_EXIT=0` (29 static routes exported cleanly)
- **Next Recommended Action:** Test the updated Shared AI Manager on an Android Development Build (`npm run android`), or approve starting **Phase 1B (Core Journaling Polish: removing the daily-task lock, unifying `+` into `/compose`, Voice-to-Journal, Notebooks/Tags, Explore/Garden/Calendar, Privacy Lock, and Export)**.

---

### Prompt #7
- **Timestamp:** 2026-12-06 20:13 IST (Asia/Kolkata)
- **Associated Phase:** Phase 1A — Shared AI Manager & 3-Mode Connection
- **Original User Prompt:** `what is the next step ?`
- **Summary:**
  Outlined the immediate next step in plain terms: optionally smoke-test the Shared AI Manager on Android (`npm run android`), then proceed to **Phase 1B (Core Journaling Polish, Navigation Unification & Privacy Foundations)**—removing the forced Daily Task lock, unifying `+` into `/compose`, adding Voice-to-Journal, Notebooks & Tags, Hybrid Search + Garden/Calendar access, Biometric/PIN Lock, Reminder Time picker, and JSON/Markdown Export.
- **Actions:**
  - [x] Logged Prompt #7 in `docs/workflow/phase-1-shared-ai-manager.md`
  - [x] Explained next step (Phase 1B) in plain terms with app/user impact and pros & cons
  - [ ] Awaiting user go-ahead to begin Phase 1B
- **Files Modified:**
  - `docs/workflow/phase-1-shared-ai-manager.md` (appended Prompt #7)
- **Tests Performed:** Verified documentation updates via `read_file`.
- **Next Recommended Action:** Choose whether to test Phase 1A on Android first or give the go-ahead to start **Phase 1B**.

---

### Prompt #11
- **Timestamp:** 2026-12-06 22:40 IST (Asia/Kolkata)
- **Associated Phase:** Phase 1A — Shared AI Manager & 3-Mode Connection (read-only architecture check)
- **Original User Prompt:** `does app support AGUI ?`
- **Summary:**
  Searched the entire codebase (`src/`, `package.json`, `docs/`) for AG-UI (`agui`, `ag-ui`, `ag_ui`) and reviewed `src/lib/ai/types.ts` and `src/lib/ai/providers/geminiCloudProvider.ts`. Confirmed Nimo does **not** currently implement or include the AG-UI (Agent–User Interaction) protocol. Instead, it uses its own custom internal AI manager (`src/lib/ai/*`) with plain streaming text (`onToken`) and structured JSON output over on-device `react-native-executorch` and Google Gemini's Interactions API (`?alt=sse`). Explained in simple terms how Nimo works today, whether AG-UI could be added later, and pros & cons.
- **Actions:**
  - [x] Searched repository for `agui` / `ag-ui` / `ag_ui` references (only comment match was `Tamagui` in `src/constants/theme.ts`)
  - [x] Inspected `src/lib/ai/types.ts` and `src/lib/ai/providers/geminiCloudProvider.ts`
  - [x] Updated `docs/workflow/phase-1-shared-ai-manager.md` and `docs/AI-WORKFLOW.md` without changing the active phase
- **Decisions, Scope Boundaries & Missing Requirements:**
  - Read-only question; no AG-UI libraries or code added.
- **Files Modified:**
  - `docs/workflow/phase-1-shared-ai-manager.md` (appended Prompt #11)
  - `docs/AI-WORKFLOW.md` (updated last-checked status note)
- **Tests Performed:** Verified codebase search output and read `src/lib/ai/types.ts` + `geminiCloudProvider.ts`; verified saved docs via `read_file`.
- **Next Recommended Action:** Confirm if you want to test Android builds, begin **Phase 1B**, or discuss whether AG-UI fits your Phase 3 cloud agent plans.
