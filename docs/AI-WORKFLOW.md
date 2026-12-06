# Nimo — AI Development Workflow Dashboard

**Current Phase:** AdMob Integration — Android Dev Build Queued on EAS (`a659272f`) / Next: Phase 1B
**Objective:** Integrate Google AdMob (`react-native-google-mobile-ads`) cleanly per `requirements.md` without breaking web builds or cluttering the journaling experience.
**Last Verified:** 2026-12-06 23:30 IST (Committed `067a3ac` to `origin/main` and queued Android EAS dev build `a659272f-0655-40f7-8bdf-38d75872e96d`)

---

## Planned Phases

| Phase | Name | Status | Document |
| :--- | :--- | :--- | :--- |
| **Phase 0** | Audit, Planning & Pre-Build Alignment | **Done** | [phase-0-audit-and-planning.md](./workflow/phase-0-audit-and-planning.md) |
| **Phase 1A** | Shared AI Manager & 3-Mode Connection (On-Device, BYOK, Cloud AI) | **Implemented (Verify on Device)** | [phase-1-shared-ai-manager.md](./workflow/phase-1-shared-ai-manager.md) |
| **Phase 1B** | Core Journaling Polish, Navigation Unification & Privacy Foundations | **Plan Ready** | [phase-1b-core-journaling.md](./workflow/phase-1b-core-journaling.md) |
| **AdMob** | Google AdMob Banner Integration (`requirements.md`) | **Implemented (Verify on Rebuild)** | [phase-admob-ads.md](./workflow/phase-admob-ads.md) |
| **Phase 2** | On-Device Personalization Engine (Memory Graph, Temporal RAG & Auto-Enrichment) | Pending Approval | — |
| **Phase 3** | Hybrid Cloud Boost (Gemini Edge Function), Weekly Letters & Guided Journaling | Pending Approval | — |

---

## Current Phase Tasks

- [x] Verify Expo SDK v56 docs (`expo-secure-store`, `expo-device`, `expo-file-system`, `expo/fetch`) and Gemini Interactions API docs
- [x] Install `expo-secure-store` and register plugin in `app.config.ts`
- [x] Build shared AI manager, memory coordinator, priority queue, and 3 connectors (`src/lib/ai/*`)
- [x] Wire Search memory (`ragService.ts`), model manager (`useModelStore.ts`), writing helper (`useReflectionCopilot.ts`), and Chat (`NimoAIChat.tsx`)
- [x] Pass `npx tsc --noEmit`, targeted `eslint` (0 errors, 0 warnings), and priority-queue/sanitizer unit tests
- [x] Pull and inspect Mobbin iOS journaling screen references (`stoic.`, `5 Minute Journal`, `How We Feel`, `Open`)
- [x] Complete Phase 1B `/grill-me` design alignment (unified `/compose` + Voice-to-Journal + Explore/Notebooks/Garden + Reminder Picker & Export; App Lock skipped)
- [x] Write Phase 1B detailed plan (`phase_1b_plan.md`)
- [x] Checked `requirements.md` and Expo SDK v56 `react-native-google-mobile-ads` plugin docs
- [x] Installed `react-native-google-mobile-ads@17.0.0`, configured `app.config.ts`, initialized SDK in `_layout.tsx`, created `AdBanner`, and placed banners on Search, AI Catalog, and Profile
- [ ] Approve starting **Phase 1B** (`phase_1b_plan.md`) or run a native Android build (`npm run android`) when ready to test ads on device

---

## Outstanding Issues & Decisions

- **Communication Rule:** Always explain changes in simple, everyday language (no technical jargon)—what we are doing, what problem it solves, app impact, user impact, and pros & cons.
- **BYOK Safety:** `expo-secure-store` plugin added to `app.config.ts`; requires a native rebuild (`expo run:android` / EAS) for hardware Keystore/Keychain, while safely falling back to isolated MMKV on older dev builds.
- **Pre-existing Repo Lint:** Full `npm run lint` reports 45 pre-existing errors in untouched files (`compose.tsx`, `useOnboarding.ts`, etc.); all modified/created AI files pass with 0 errors and 0 warnings.
- **AdMob Placeholders:** Google AdMob is integrated cleanly in code (Android-only), with placeholder production IDs left in `app.config.ts` and `AdBanner.tsx` until Play Store release (`eas build` / `expo prebuild` not run per `requirements.md`).

---

## Next Recommended Action

Replace placeholder AdMob IDs in `app.config.ts` / `AdBanner.tsx` (or `.env`) before production release, and reply **"Start Phase 1B"** when ready to build the Phase 1B journaling features.
