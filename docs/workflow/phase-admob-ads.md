# AdMob Integration — Banner Ads (`react-native-google-mobile-ads`)

**Phase Goal:** Integrate Google AdMob (`react-native-google-mobile-ads`) per `requirements.md`, safely guarding web builds and keeping the UI calm and non-intrusive without running `eas build` or `expo prebuild`.

**Acceptance Criteria:**
- `react-native-google-mobile-ads` installed via `npx expo install` and configured in `app.config.ts`.
- `mobileAds().initialize()` initialized once at app startup in `src/app/_layout.tsx` (safely skipped on web).
- Reusable `AdBanner` component (`BannerAd` + `BannerAdSize.ANCHORED_ADAPTIVE_BANNER`) uses `TestIds.ADAPTIVE_BANNER` in dev, returns `null` on web, and handles `onAdFailedToLoad` gracefully.
- Ads placed cleanly on approved screens without overlapping the floating `+` tab bar or safe areas.
- `npx tsc --noEmit`, targeted ESLint, and `npx expo export -p web` pass cleanly.

---

## Prompt History

### Prompt #9
- **Timestamp:** 2026-12-06 20:41 IST (Asia/Kolkata)
- **Associated Phase:** AdMob Integration
- **Original User Prompt:** `integrate ads to the app.`
- **Summary:**
  Reviewed `requirements.md` and checked Expo SDK v56 `react-native-google-mobile-ads` plugin docs. Identified the 3 open items listed in `requirements.md` (`androidAppId`/`bannerUnitId` placeholders, Android-only vs. iOS, and exact screen placement) and asked the user to confirm them before installing and editing code.
- **Actions:**
  - [x] Checked `requirements.md` open placeholders and `react-native-google-mobile-ads` Expo SDK v56 config plugin docs
  - [x] Inspected `src/app/(app)/index.tsx`, `search.tsx`, `ai.tsx`, `profile.tsx`
  - [x] Created `docs/workflow/phase-admob-ads.md` and updated `docs/AI-WORKFLOW.md`
  - [ ] Confirm IDs, platform scope, and screen placement with user before installing/coding
- **Decisions, Scope Boundaries & Missing Requirements:**
  - `requirements.md` has placeholder IDs (`ca-app-pub-1976543470005757~YOUR_ANDROID_APP_ID` and `ca-app-pub-1976543470005757/YOUR_BANNER_AD_UNIT_ID`) and specifies not running `eas build`, `eas submit`, or `expo prebuild` yet.
- **Files Modified:**
  - `docs/AI-WORKFLOW.md` (updated)
  - `docs/workflow/phase-admob-ads.md` (new)
- **Tests Performed:** Verified documentation updates via `read_file`.
- **Next Recommended Action:** Answer the 3 quick AdMob setup questions so implementation can begin right away.

---

### Prompt #9 — Implementation Complete
- **Timestamp:** 2026-12-06 22:34 IST (Asia/Kolkata)
- **Associated Phase:** AdMob Integration
- **Summary:**
  Installed `react-native-google-mobile-ads@17.0.0` (the v17 release compatible with `react-native@0.85.3`), configured Android-only plugin in `app.config.ts` (using Google's Android test App ID in development and `EXPO_PUBLIC_ADMOB_ANDROID_APP_ID` / placeholder in production), initialized `mobileAds().initialize()` safely on startup in `src/app/_layout.tsx` via `src/lib/ads.ts` (no-op `src/lib/ads.web.ts` on Web), built `src/components/AdBanner.tsx` (+ `AdBanner.web.tsx`), and placed banners with 22px tab-bar clearance on `SearchScreenView.tsx`, `NimoAIChat.tsx` (`ModelDownloadCatalog`), and `ProfileScreenView.tsx` (leaving Home and Writing ad-free). Did not run `eas build`, `eas submit`, or `expo prebuild` per `requirements.md`.
- **Actions:**
  - [x] Installed `react-native-google-mobile-ads@17.0.0` via `npx expo install`
  - [x] Configured `app.config.ts` plugin for Android
  - [x] Added startup initialization (`src/lib/ads.ts`, `src/lib/ads.web.ts`, `src/app/_layout.tsx`)
  - [x] Built `src/components/AdBanner.tsx` and `src/components/AdBanner.web.tsx`
  - [x] Placed `<AdBanner bottomSpacer={22} />` on Search, Nimo AI Model Catalog, and Profile
  - [x] Verified `npx tsc --noEmit` (`TSC_EXIT=0`) and targeted ESLint (`LINT_EXIT=0`)
  - [ ] Native rebuild (`eas build` / `expo prebuild`) intentionally skipped per `requirements.md`
- **Decisions, Scope Boundaries & Missing Requirements:**
  - `react-native-google-mobile-ads@17.5.0` requires `react-native >= 0.86.0`; pinned `17.0.0` which supports `react-native >= 0.76` cleanly.
  - Real AdMob Android App ID and Banner Unit ID remain configurable via `EXPO_PUBLIC_ADMOB_ANDROID_APP_ID` / `EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID` or by replacing the placeholders before Play Store release.
- **Files Modified:**
  - `package.json`, `package-lock.json`, `app.config.ts`
  - `src/lib/ads.ts`, `src/lib/ads.web.ts`
  - `src/components/AdBanner.tsx`, `src/components/AdBanner.web.tsx`
  - `src/app/_layout.tsx`
  - `src/features/search/components/SearchScreenView.tsx`
  - `src/features/ai/components/NimoAIChat.tsx`
  - `src/features/profile/components/ProfileScreenView.tsx`
- **Tests Performed:**
  - `npx tsc --noEmit` → `TSC_EXIT=0`
  - Targeted `npx eslint ...` → `LINT_EXIT=0` (0 errors; 16 pre-existing warnings in `_layout.tsx`)
  - `npx expo export -p web` → `WEB_EXPORT_EXIT=0` (29 static routes exported cleanly)
- **Next Recommended Action:** Swap in your real AdMob IDs when ready for release, or tell me to begin **Phase 1B**.

---

### Prompt #10
- **Timestamp:** 2026-12-06 22:37 IST (Asia/Kolkata)
- **Associated Phase:** AdMob Integration (and Phase 1A recap)
- **Original User Prompt:** `what new libraries we added ?`
- **Summary:**
  Checked `package.json` and `git diff -- package.json` against the last commit (`c74510f`). Confirmed exactly two new packages were added during our work: `expo-secure-store` (`~56.0.4`) in Phase 1A and `react-native-google-mobile-ads` (`17.0.0`) in AdMob Integration (along with their transitive dependencies in `package-lock.json`).
- **Actions:**
  - [x] Read `package.json` and ran `git diff -- package.json` + `git log -n 3 --oneline`
  - [x] Summarized both newly added libraries in plain, jargon-free language
- **Decisions, Scope Boundaries & Missing Requirements:**
  - Read-only status question; no source code or packages modified.
- **Files Modified:**
  - `docs/workflow/phase-admob-ads.md` (updated)
  - `docs/AI-WORKFLOW.md` (updated)
- **Tests Performed:** Verified `package.json` contents and git diff directly via `read_file` and `git diff -- package.json`; verified doc saves via `read_file`.
- **Next Recommended Action:** Create a new Android build when ready to verify test ads on a device, swap in real AdMob IDs before Play Store release, or tell me to begin **Phase 1B**.

---

### Prompt #12
- **Timestamp:** 2026-12-06 22:47 IST (Asia/Kolkata)
- **Associated Phase:** AdMob Integration (Pre-EAS Dev Build Readiness Check)
- **Original User Prompt:** `Anything important to consider before initiating dev build in EAS?`
- **Summary:**
  Inspected `app.config.ts`, `eas.json`, `.gitignore`, `.env.local` key names, `google-services.json` client package names, `android/app/build.gradle`, and `npx expo config --type public` with `APP_VARIANT=development`. Verified Android dev config (`com.cornerstonestudio.nimoai.dev` + Google test `androidAppId`) resolves cleanly and matches `google-services.json`, while flagging 5 practical pre-build checks: iOS AdMob `iosAppId` missing (build Android-only for now), gitignored `.env.local` keys (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_KEY`), EAS keystore SHA-1 for Google Sign-In, stale gitignored local `android/` vs fresh EAS prebuild, and `eas.json` CLI `>= 20.2.0` + `runtimeVersion` (`appVersion`).
- **Actions:**
  - [x] Read `app.config.ts`, `eas.json`, `.gitignore`, `android/gradle.properties`, `android/app/build.gradle`, `android/build.gradle`, `src/features/auth/utils/authConstants.ts`
  - [x] Verified `.env.local` key names (values kept private) and `google-services.json` client package names (`com.cornerstonestudio.nimoai`, `.dev`, `.preview`)
  - [x] Verified resolved `APP_VARIANT=development` config via `npx expo config --type public`
- **Decisions, Scope Boundaries & Missing Requirements:**
  - Read-only pre-flight check; did not run `eas build` per `requirements.md`.
- **Files Modified:**
  - `docs/workflow/phase-admob-ads.md` (appended Prompt #12)
  - `docs/AI-WORKFLOW.md` (updated last-checked status note)
- **Tests Performed:** `APP_VARIANT=development` `npx expo config --type public` succeeded (exit code 0); verified saved docs via `read_file`.
- **Next Recommended Action:** Confirm `.env.local` keys (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_KEY`) are set in EAS Environment Variables for `development`, commit your clean changes if desired, and run `eas build --profile development --platform android`.

---

### Prompt #13
- **Timestamp:** 2026-12-06 23:06 IST (Asia/Kolkata)
- **Associated Phase:** AdMob Integration & Phase 1A (Git Commit/Push + Android EAS Dev Build)
- **Original User Prompt:** `Commit and push the code and initate dev build in EAS.`
- **Summary:**
  Staged and committed Phase 1A (`src/lib/ai/*`, `expo-secure-store`, AI wiring), Google AdMob integration (`react-native-google-mobile-ads`, `AdBanner`, `src/lib/ads*`), workflow documentation (`AGENTS.md`, `docs/`), and `requirements.md`, pushed to `origin/main`, and initiated an Android `development` profile build on EAS (`--platform android --profile development --non-interactive --no-wait`, keeping iOS excluded until `iosAppId` is provided).
- **Actions:**
  - [x] Updated workflow documentation before committing
  - [x] Staged, committed (`067a3ac`), and pushed changes (`34 files changed`) to `origin/main`
  - [x] Initiated Android `development` build in EAS (`a659272f-0655-40f7-8bdf-38d75872e96d`) using `eas build --profile development --platform android --non-interactive --no-wait`
  - [ ] Wait for EAS cloud build to finish compiling and verify test ads + BYOK secure storage on Android device
- **Decisions, Scope Boundaries & Missing Requirements:**
  - Built Android only (`--platform android`) because `app.config.ts` does not define `iosAppId` yet.
  - Kept `.env.local` out of Git (`.gitignore` excludes `.env*.local`). EAS build output confirmed `No environment variables with visibility "Plain text" and "Sensitive" found for the "development" environment on EAS` (`APP_VARIANT` loaded from `eas.json`).
- **Files Modified:**
  - `docs/workflow/phase-admob-ads.md` (updated)
  - `docs/AI-WORKFLOW.md` (updated)
- **Tests Performed:**
  - `git commit` + `git push origin main` → commit `067a3ac` pushed (`c74510f..067a3ac`).
  - `eas build --profile development --platform android --non-interactive --no-wait` → exited `0`, uploaded `52.4 MB`, queued build `a659272f-0655-40f7-8bdf-38d75872e96d` (`https://expo.dev/accounts/dakstar-org/projects/Nimo/builds/a659272f-0655-40f7-8bdf-38d75872e96d`).
- **Next Recommended Action:** Open the EAS build link to download and install the dev APK once compilation finishes; add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` in the EAS Dashboard if needed for cloud sync/features in dev builds.
