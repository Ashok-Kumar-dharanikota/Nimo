import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { ResourceFetcherUtils } from 'react-native-executorch';
import { ExpoResourceFetcher } from 'react-native-executorch-expo-resource-fetcher';
import * as FileSystem from 'expo-file-system/legacy';
import { AVAILABLE_MODELS, getModelById, type AvailableModel } from '@/lib/ai/modelCatalog';
import { resourceCoordinator } from '@/lib/ai/resourceCoordinator';
import {
  AI_CONFIG_KEYS,
  aiConfigStorage,
  emitAIRuntimeConfigChange,
} from '@/lib/ai/runtimeState';

export { AVAILABLE_MODELS, type AvailableModel };

let listeners: (() => void)[] = [];
function emitChange() {
  updateSnapshot();
  emitAIRuntimeConfigChange();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

let cachedSnapshot = {
  selectedModelId: aiConfigStorage.getString(AI_CONFIG_KEYS.SELECTED_MODEL) ?? 'llama3_2_1b',
  isModelActivated: aiConfigStorage.getBoolean(AI_CONFIG_KEYS.IS_ACTIVATED) ?? false,
};

function updateSnapshot() {
  cachedSnapshot = {
    selectedModelId: aiConfigStorage.getString(AI_CONFIG_KEYS.SELECTED_MODEL) ?? 'llama3_2_1b',
    isModelActivated: aiConfigStorage.getBoolean(AI_CONFIG_KEYS.IS_ACTIVATED) ?? false,
  };
}

function getSnapshot() {
  return cachedSnapshot;
}

export function useModelStore() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const [installedModelIds, setInstalledModelIds] = useState<string[]>([]);
  const [modelDiskSizes, setModelDiskSizes] = useState<Record<string, string>>({});
  const [totalAiStorageBytes, setTotalAiStorageBytes] = useState<number>(0);
  const [isScanningModels, setIsScanningModels] = useState<boolean>(false);

  const checkInstalledModels = useCallback(async () => {
    if (Platform.OS === 'web') return;
    try {
      const rneDir = `${FileSystem.documentDirectory}react-native-executorch/`;
      const dirInfo = await FileSystem.getInfoAsync(rneDir);
      if (!dirInfo.exists) {
        setInstalledModelIds([]);
        setModelDiskSizes({});
        setTotalAiStorageBytes(0);
        return;
      }

      setIsScanningModels(true);
      const files = await FileSystem.readDirectoryAsync(rneDir);
      const installed: string[] = [];
      const sizes: Record<string, string> = {};
      let totalBytes = 0;

      for (const model of AVAILABLE_MODELS) {
        try {
          const config = model.getModelConfig();
          const filename = ResourceFetcherUtils.getFilenameFromUri(config.modelSource as string);
          if (files.includes(filename)) {
            installed.push(model.id);
            const fileInfo = await FileSystem.getInfoAsync(`${rneDir}${filename}`);
            if (fileInfo.exists && typeof fileInfo.size === 'number') {
              totalBytes += fileInfo.size;
              const sizeMB = (fileInfo.size / (1024 * 1024)).toFixed(0);
              sizes[model.id] = `${sizeMB} MB`;
            } else {
              sizes[model.id] = model.sizeLabel;
            }
          }
        } catch {
          // Ignore lookup errors for individual model configs
        }
      }

      setInstalledModelIds(installed);
      setModelDiskSizes(sizes);
      setTotalAiStorageBytes(totalBytes);
    } catch (e) {
      console.warn('[Nimo] Error checking installed models:', e);
    } finally {
      setIsScanningModels(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void checkInstalledModels();
    }, 0);
    return () => clearTimeout(timer);
  }, [checkInstalledModels]);

  const selectModel = useCallback((modelId: string) => {
    aiConfigStorage.set(AI_CONFIG_KEYS.SELECTED_MODEL, modelId);
    emitChange();
  }, []);

  const activateModel = useCallback((modelId?: string) => {
    if (modelId) {
      aiConfigStorage.set(AI_CONFIG_KEYS.SELECTED_MODEL, modelId);
    }
    aiConfigStorage.set(AI_CONFIG_KEYS.IS_ACTIVATED, true);
    emitChange();
  }, []);

  const deactivateModel = useCallback(() => {
    aiConfigStorage.set(AI_CONFIG_KEYS.IS_ACTIVATED, false);
    emitChange();
  }, []);

  const clearModel = useCallback(() => {
    aiConfigStorage.remove(AI_CONFIG_KEYS.SELECTED_MODEL);
    aiConfigStorage.remove(AI_CONFIG_KEYS.IS_ACTIVATED);
    emitChange();
  }, []);

  const deleteModel = useCallback(
    async (modelId: string): Promise<boolean> => {
      try {
        const model = AVAILABLE_MODELS.find((m) => m.id === modelId);
        if (!model) return false;

        // Interrupt and release any loaded native handle before deleting files on disk
        if (resourceCoordinator.getLoadedSlot('llm')?.key === modelId) {
          await resourceCoordinator.releaseSlot('llm');
        }

        const config = model.getModelConfig();
        await ExpoResourceFetcher.deleteResources(
          config.modelSource,
          config.tokenizerSource,
          config.tokenizerConfigSource
        );

        if (state.selectedModelId === modelId && state.isModelActivated) {
          deactivateModel();
        }

        await checkInstalledModels();
        return true;
      } catch (err) {
        console.error('[Nimo] Failed to delete model:', err);
        return false;
      }
    },
    [state.selectedModelId, state.isModelActivated, deactivateModel, checkInstalledModels]
  );

  const selectedModel = getModelById(state.selectedModelId);

  const totalAiStorageUsed =
    totalAiStorageBytes > 0 ? `${(totalAiStorageBytes / (1024 * 1024)).toFixed(0)} MB` : '0 MB';

  return {
    selectedModelId: state.selectedModelId,
    selectedModel,
    isModelActivated: state.isModelActivated,
    installedModelIds,
    modelDiskSizes,
    totalAiStorageUsed,
    isScanningModels,
    selectModel,
    activateModel,
    deactivateModel,
    clearModel,
    deleteModel,
    refreshInstalledModels: checkInstalledModels,
  };
}
