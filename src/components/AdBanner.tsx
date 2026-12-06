import React, { useState } from 'react';
import { Platform, View } from 'react-native';
import { isMobileAdsNativeAvailable } from '@/lib/ads';

const PRODUCTION_ANDROID_BANNER_ID =
  process.env.EXPO_PUBLIC_ADMOB_ANDROID_BANNER_ID ||
  'ca-app-pub-1976543470005757/YOUR_BANNER_AD_UNIT_ID';

interface AdBannerProps {
  /** Extra bottom clearance (e.g. above the floating '+' tab bar button). */
  bottomSpacer?: number;
}

/**
 * Adaptive Google AdMob banner guarded safely for Web, iOS (Android-only phase),
 * un-rebuilt binaries, and load failures.
 */
export function AdBanner({ bottomSpacer = 0 }: AdBannerProps) {
  const [hasFailed, setHasFailed] = useState(false);

  if (Platform.OS !== 'android' || !isMobileAdsNativeAvailable() || hasFailed) {
    return null;
  }

  // Lazy load after TurboModule presence check so older APKs never throw on import.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const ads = require('react-native-google-mobile-ads') as typeof import('react-native-google-mobile-ads');
  const { BannerAd, BannerAdSize, TestIds } = ads;
  const unitId = __DEV__ ? TestIds.ADAPTIVE_BANNER : PRODUCTION_ANDROID_BANNER_ID;

  return (
    <View
      className="w-full items-center justify-center bg-[#fbf9f4]"
      style={bottomSpacer > 0 ? { paddingBottom: bottomSpacer } : undefined}
    >
      <BannerAd
        unitId={unitId}
        size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        requestOptions={{
          requestNonPersonalizedAdsOnly: true,
        }}
        onAdFailedToLoad={(error) => {
          console.warn('[Nimo] Banner ad failed to load:', error?.message || error);
          setHasFailed(true);
        }}
      />
    </View>
  );
}
