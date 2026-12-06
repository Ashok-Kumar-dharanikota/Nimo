# Phase 1B — Core Journaling Polish, Navigation Unification & Privacy Foundations

**Phase Goal:** Remove day-one friction (forced daily-task lock and split writing screens), replace placeholder tabs with real Notebooks, Hybrid Search, Memory Garden & Calendar views, and add Voice-to-Journal, Privacy Lock, Reminder Time picker, and Local Export—guided by `mobile-app-ui-design` and Mobbin iOS journaling references.

**Acceptance Criteria:**
- Users can write Moments and use AI Chat immediately with zero forced `dailyTask` lock.
- `+` and `Write Entry` open one unified `/compose` screen with Media, Voice Memo, Moods, Notebooks, Tags, and AI Spark.
- `SearchScreenView` unifies Memories (keyword + semantic + filters + starter chips), Notebooks, and `MemoryTree` Garden/Calendar.
- Markdown renders cleanly on entry read views (`StorybookTimeline`, `MomentDetailScreenView`).
- Biometric/PIN App Lock, editable Reminder Time picker, and Markdown/JSON Export work end-to-end.

---

## Prompt History

### Prompt #8
- **Timestamp:** 2026-12-06 20:20 IST (Asia/Kolkata)
- **Associated Phase:** Phase 1B — Core Journaling Polish, Navigation Unification & Privacy Foundations
- **Original User Prompt:** `/plan /grill-me  begin Phase 1B use current design skills and refer the mobbin designs for reference.`
- **Summary:**
  Read design skills (`best-practices`, `mobbin-search`, `search`, `mobile-app-ui-design`, `building-native-ui`), checked user's Mobbin collections (`list_collections`), and inspected real iOS journaling references on Mobbin (`stoic.`, `5 Minute Journal`, `How We Feel`, `Open`). Started the `/grill-me` design interview for Phase 1B in plain language before creating the Phase 1B implementation plan artifact.
- **Actions:**
  - [x] Read design & Mobbin skills (`SKILL.md` files)
  - [x] Searched and visually inspected Mobbin iOS screens (`stoic.`, `5 Minute Journal`, `How We Feel`, `Open`)
  - [x] Created `docs/workflow/phase-1b-core-journaling.md` and updated `docs/AI-WORKFLOW.md`
  - [ ] Complete Phase 1B `/grill-me` questions and author `phase_1b_plan.md` artifact
- **Decisions, Scope Boundaries & Missing Requirements:**
  - Mobbin references are iOS screens (used as structural inspiration while keeping Nimo's warm cream/olive/espresso palette `#fbf9f4`, `#566434`, `#27170c`).
  - Remaining in PLAN mode until `/grill-me` finishes and user approves `phase_1b_plan.md`.
- **Files Modified:**
  - `docs/AI-WORKFLOW.md` (updated)
  - `docs/workflow/phase-1b-core-journaling.md` (new)
- **Tests Performed:** Verified documentation updates via `read_file`.
- **Next Recommended Action:** Complete the Phase 1B `/grill-me` questions to finalize the detailed build plan.

---

### Prompt #8 — Design Alignment & Plan Finalization
- **Timestamp:** 2026-12-06 20:35 IST (Asia/Kolkata)
- **Associated Phase:** Phase 1B — Core Journaling Polish, Navigation Unification & Privacy Foundations
- **Summary:**
  Completed the 4-branch `/grill-me` interview for Phase 1B:
  1. Unified Writing & Daily Tasks: Remove forced Daily Task lock completely; open one unified `/compose` screen with Photo, Mic, AI Spark, and sentence-starter chips above the keyboard.
  2. Voice-to-Journal: Save playable voice memo inside entry + optional "Turn into Text" transcription button (`SpeechToTextModule` on-device or BYOK/Cloud Gemini audio).
  3. Notebooks, Tags & Explore Hub: Explore tab switches between Memories, Notebooks, and Garden/Calendar; seed 4 starter notebooks (*Daily Thoughts*, *Gratitude*, *Work & Focus*, *Personal Growth*) + custom notebooks + tags + search filter chips.
  4. Privacy & Export: Skip App Lock for now; focus on editable Reminder Time picker (`@expo/ui/community/datetime-picker`) and one-tap Export (Markdown or JSON via `expo-sharing`).
  Verified Expo SDK v56 docs for `expo-audio`, `expo-sharing`, and `@expo/ui/community/datetime-picker`, and authored `phase_1b_plan.md`.
- **Actions:**
  - [x] Completed Phase 1B `/grill-me` decisions
  - [x] Verified Expo SDK v56 docs and `@expo/ui/community/datetime-picker` availability
  - [x] Created `phase_1b_plan.md` artifact
  - [x] Updated `docs/AI-WORKFLOW.md` and `docs/workflow/phase-1b-core-journaling.md`
  - [ ] Approved by user to begin Phase 1B implementation
- **Files Modified:**
  - `docs/AI-WORKFLOW.md` (updated)
  - `docs/workflow/phase-1b-core-journaling.md` (appended Prompt #8 follow-up)
  - Artifact: `phase_1b_plan.md`
- **Tests Performed:** Verified documentation updates via `read_file`.
- **Next Recommended Action:** Review and approve `phase_1b_plan.md` to start building Phase 1B.
