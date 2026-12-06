import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';
import { createMMKV } from 'react-native-mmkv';

const BYOK_KEY_STORAGE_NAME = 'nimo_byok_gemini_api_key';
const fallbackStorage = createMMKV({ id: 'nimo-ai-secrets' });

interface SecureStoreModule {
  getItemAsync: (key: string) => Promise<string | null>;
  setItemAsync: (key: string, value: string) => Promise<void>;
  deleteItemAsync: (key: string) => Promise<void>;
}

async function getSecureStore(): Promise<SecureStoreModule | null> {
  if (Platform.OS === 'web') return null;
  if (!requireOptionalNativeModule('ExpoSecureStore')) return null;
  try {
    return (await import('expo-secure-store')) as unknown as SecureStoreModule;
  } catch {
    return null;
  }
}

/**
 * Stores and retrieves the user's BYOK Gemini API key.
 * Uses hardware-backed Expo SecureStore when compiled in the native binary,
 * falling back cleanly to an isolated MMKV store on web or older dev clients.
 */
export async function getByokApiKey(): Promise<string | null> {
  const secureStore = await getSecureStore();
  if (secureStore) {
    try {
      const value = await secureStore.getItemAsync(BYOK_KEY_STORAGE_NAME);
      if (value) return value;
    } catch {
      // Fall back to isolated MMKV if SecureStore fails on device
    }
  }
  return fallbackStorage.getString(BYOK_KEY_STORAGE_NAME) ?? null;
}

export async function setByokApiKey(apiKey: string): Promise<void> {
  const trimmed = apiKey.trim();
  const secureStore = await getSecureStore();
  if (secureStore) {
    try {
      await secureStore.setItemAsync(BYOK_KEY_STORAGE_NAME, trimmed);
      fallbackStorage.remove(BYOK_KEY_STORAGE_NAME);
      return;
    } catch {
      // Fall through to fallback storage
    }
  }
  fallbackStorage.set(BYOK_KEY_STORAGE_NAME, trimmed);
}

export async function clearByokApiKey(): Promise<void> {
  const secureStore = await getSecureStore();
  if (secureStore) {
    try {
      await secureStore.deleteItemAsync(BYOK_KEY_STORAGE_NAME);
    } catch {
      // Ignore deletion errors
    }
  }
  fallbackStorage.remove(BYOK_KEY_STORAGE_NAME);
}

export function hasByokApiKeySync(): boolean {
  // Fast synchronous check for UI readiness indicators; exact native read is async.
  return Boolean(fallbackStorage.getString(BYOK_KEY_STORAGE_NAME));
}
