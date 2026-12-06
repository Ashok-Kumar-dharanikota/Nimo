import { Platform, TurboModuleRegistry } from 'react-native';

let isInitialized = false;

/**
 * Checks whether the native Google Mobile Ads TurboModule is compiled into
 * the current binary so older dev builds do not throw before a native rebuild.
 */
export function isMobileAdsNativeAvailable(): boolean {
  if (Platform.OS !== 'android') return false;
  try {
    return Boolean(TurboModuleRegistry.get('RNGoogleMobileAdsModule'));
  } catch {
    return false;
  }
}

/**
 * Initializes Google Mobile Ads SDK once on app startup.
 */
export async function initializeMobileAds(): Promise<void> {
  if (isInitialized || !isMobileAdsNativeAvailable()) return;
  isInitialized = true;

  try {
    const mod = await import('react-native-google-mobile-ads');
    const mobileAds = mod.default;
    await mobileAds().initialize();
  } catch (err) {
    isInitialized = false;
    console.warn('[Nimo] Google Mobile Ads initialization skipped:', err);
  }
}
