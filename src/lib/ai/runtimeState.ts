import { createMMKV } from 'react-native-mmkv';
import { clearByokApiKey, getByokApiKey, setByokApiKey } from './secretStore';
import type { AIMode } from './types';

export const aiConfigStorage = createMMKV({ id: 'nimo-ai-model-store' });

export const AI_CONFIG_KEYS = {
  SELECTED_MODEL: 'selected_model_name',
  IS_ACTIVATED: 'is_model_activated',
  AI_MODE: 'nimo_ai_mode',
  HAS_BYOK_KEY: 'nimo_has_byok_key',
} as const;

const listeners = new Set<() => void>();

export function subscribeAIRuntimeConfig(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function emitAIRuntimeConfigChange() {
  listeners.forEach((l) => l());
}

export function getAIMode(): AIMode {
  const saved = aiConfigStorage.getString(AI_CONFIG_KEYS.AI_MODE);
  if (saved === 'cloud_managed' || saved === 'cloud_byok' || saved === 'on_device') {
    return saved;
  }
  return 'on_device';
}

export function setAIModePref(mode: AIMode) {
  aiConfigStorage.set(AI_CONFIG_KEYS.AI_MODE, mode);
  emitAIRuntimeConfigChange();
}

export function getSelectedModelId(): string {
  return aiConfigStorage.getString(AI_CONFIG_KEYS.SELECTED_MODEL) ?? 'llama3_2_1b';
}

export function isOnDeviceModelActivated(): boolean {
  return aiConfigStorage.getBoolean(AI_CONFIG_KEYS.IS_ACTIVATED) ?? false;
}

export function hasByokKeyCached(): boolean {
  return aiConfigStorage.getBoolean(AI_CONFIG_KEYS.HAS_BYOK_KEY) ?? false;
}

export async function refreshByokKeyFlag(): Promise<boolean> {
  const key = await getByokApiKey();
  const has = Boolean(key && key.trim().length > 0);
  aiConfigStorage.set(AI_CONFIG_KEYS.HAS_BYOK_KEY, has);
  emitAIRuntimeConfigChange();
  return has;
}

export async function saveByokKey(apiKey: string): Promise<void> {
  await setByokApiKey(apiKey);
  aiConfigStorage.set(AI_CONFIG_KEYS.HAS_BYOK_KEY, Boolean(apiKey.trim()));
  emitAIRuntimeConfigChange();
}

export async function removeByokKey(): Promise<void> {
  await clearByokApiKey();
  aiConfigStorage.set(AI_CONFIG_KEYS.HAS_BYOK_KEY, false);
  if (getAIMode() === 'cloud_byok') {
    aiConfigStorage.set(AI_CONFIG_KEYS.AI_MODE, 'on_device');
  }
  emitAIRuntimeConfigChange();
}
