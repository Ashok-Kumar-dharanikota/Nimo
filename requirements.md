# Nimo — Next Phase Requirements

> **Status:** Pending — Do **not** build, install, or integrate until all phase requirements are received and explicitly initiated by the user.

---

## Requirement 1: Google AdMob Integration (`react-native-google-mobile-ads`)

Integrate Google AdMob into this Expo React Native app (`Nimo - A Life Journal`) using `react-native-google-mobile-ads`, without running any EAS builds or native cloud builds yet.

### Exact Steps

1. **Install package**
   - Install `react-native-google-mobile-ads` using:
     ```bash
     npx expo install react-native-google-mobile-ads
     ```

2. **Configure Expo plugin (`app.config.ts`)**
   - Update `app.config.ts` (note: this project uses `app.config.ts`, not `app.json`) to configure the `react-native-google-mobile-ads` plugin with:
     - `androidAppId`: `"ca-app-pub-1976543470005757~YOUR_ANDROID_APP_ID"`

3. **Initialize Mobile Ads SDK at startup**
   - Initialize the Google Mobile Ads SDK (`mobileAds().initialize()`) once on app startup inside the root layout component (`src/app/_layout.tsx`).
   - Ensure it safely handles non-native environments (such as web, where `src/app/_layout.web.tsx` is used and `Platform.OS === 'web'`) so web builds (`https://nimo.expo.app`) do not break.

4. **Create reusable `AdBanner` component**
   - Create a reusable `AdBanner` component (e.g., under `src/components/`) using `BannerAd` and `BannerAdSize.ANCHORED_ADAPTIVE_BANNER`:
     - Automatically use `TestIds.ADAPTIVE_BANNER` when `__DEV__` is `true`.
     - Use the production Ad Unit ID `"ca-app-pub-1976543470005757/YOUR_BANNER_AD_UNIT_ID"` in production builds.
     - Return `null` on web (`Platform.OS === 'web'`) and gracefully handle `onAdFailedToLoad` errors so the UI never breaks if an ad fails to load.

5. **Render `<AdBanner />` on main screen(s)**
   - Add `<AdBanner />` cleanly to the bottom of the main screen(s) without overlapping navigation bars (e.g., the tab bar in `src/app/(app)/_layout.tsx` with its floating `+` button) or safe areas.

6. **Build & prebuild guardrails**
   - Do **NOT** run `eas build`, `eas submit`, or `expo prebuild` yet.
   - Stop after completing the code and configuration changes and summarize which files were modified.

### Open Placeholders / Items Needed Before Implementation
- Replace `ca-app-pub-1976543470005757~YOUR_ANDROID_APP_ID` with the real AdMob Android App ID.
- Replace `ca-app-pub-1976543470005757/YOUR_BANNER_AD_UNIT_ID` with the real AdMob Banner Ad Unit ID.
- Confirm whether iOS (`iosAppId` / iOS banner unit ID) is needed or Android-only for this phase.
- Confirm exact placement across main screens (e.g., `src/app/(app)/index.tsx`, `search.tsx`, `ai.tsx`, `profile.tsx`, or a shared wrapper above the tab bar in `src/app/(app)/_layout.tsx`).
- Check Expo SDK v56 docs (`https://docs.expo.dev/versions/v56.0.0/`) before writing any code (per `AGENTS.md`).
