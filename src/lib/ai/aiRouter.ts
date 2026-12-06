import { useSyncExternalStore } from 'react';
import { executionQueue } from './executionQueue';
import { ExecuTorchProvider } from './providers/executorchProvider';
import { GeminiCloudProvider } from './providers/geminiCloudProvider';
import { heuristicProvider } from './providers/heuristicProvider';
import { resourceCoordinator } from './resourceCoordinator';
import {
  getAIMode,
  getSelectedModelId,
  hasByokKeyCached,
  isOnDeviceModelActivated,
  refreshByokKeyFlag,
  removeByokKey,
  saveByokKey,
  setAIModePref,
  subscribeAIRuntimeConfig,
} from './runtimeState';
import type {
  AIMode,
  AIProvider,
  AIRuntimeSnapshot,
  AIStreamCallbacks,
  AIStructuredResult,
  AITextRequest,
  AITextResult,
} from './types';

function getManagedProxyUrl(): string | null {
  const base = process.env.EXPO_PUBLIC_SUPABASE_URL;
  return base ? `${base.replace(/\/$/, '')}/functions/v1/nimo-ai` : null;
}

class AIRouter {
  private executorchProvider = new ExecuTorchProvider({
    getSelectedModelId,
    isModelEnabled: () => getAIMode() === 'on_device' && isOnDeviceModelActivated(),
  });

  private cloudProvider = new GeminiCloudProvider({
    getMode: getAIMode,
    getManagedProxyUrl,
  });

  private activeProvider: AIProvider | null = null;
  private isCloudGenerating = false;
  private cloudError: string | null = null;
  private listeners = new Set<() => void>();
  private cachedSnapshot: AIRuntimeSnapshot;

  constructor() {
    this.cachedSnapshot = this.computeSnapshot();
    resourceCoordinator.subscribe(() => this.notify());
    subscribeAIRuntimeConfig(() => this.notify());
    void refreshByokKeyFlag();
  }

  private computeSnapshot(): AIRuntimeSnapshot {
    const mode = getAIMode();
    const hasByokKey = hasByokKeyCached();
    const coord = resourceCoordinator.getStatus();

    if (mode === 'cloud_byok' || mode === 'cloud_managed') {
      const cloudConfigured =
        mode === 'cloud_byok' ? hasByokKey : Boolean(getManagedProxyUrl());
      const phase = this.cloudError
        ? 'error'
        : this.isCloudGenerating
          ? 'generating'
          : cloudConfigured
            ? 'ready'
            : 'idle';

      return {
        mode,
        phase,
        activeModelId: mode === 'cloud_byok' ? 'gemini-byok' : 'gemini-cloud',
        downloadProgress: 1,
        error: this.cloudError,
        isReady: cloudConfigured,
        isGenerating: this.isCloudGenerating,
        hasByokKey,
      };
    }

    return {
      mode,
      phase: coord.phase,
      activeModelId: coord.activeModelId ?? getSelectedModelId(),
      downloadProgress: coord.downloadProgress,
      error: coord.error,
      isReady: coord.phase === 'ready' || coord.phase === 'generating',
      isGenerating: coord.phase === 'generating',
      hasByokKey,
    };
  }

  private notify() {
    this.cachedSnapshot = this.computeSnapshot();
    this.listeners.forEach((l) => l());
  }

  public subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  public getSnapshot = (): AIRuntimeSnapshot => {
    return this.cachedSnapshot;
  };

  public async setMode(mode: AIMode): Promise<void> {
    this.cloudError = null;
    setAIModePref(mode);
    if (mode !== 'on_device') {
      // Free heavy on-device LLM RAM immediately when switching to Cloud or BYOK.
      await resourceCoordinator.releaseSlot('llm');
    }
    this.notify();
  }

  public async warmupOnDevice(): Promise<void> {
    if (getAIMode() !== 'on_device' || !isOnDeviceModelActivated()) return;
    await executionQueue.enqueue({
      priority: 'normal',
      run: async () => {
        await this.executorchProvider.warmup().catch(() => undefined);
      },
    });
  }

  /**
   * Preloads the selected on-device model into RAM without running inference.
   */
  public async ensureOnDeviceReady(): Promise<boolean> {
    if (getAIMode() !== 'on_device' || !isOnDeviceModelActivated()) {
      return getAIMode() !== 'on_device';
    }
    try {
      await this.executorchProvider.warmup();
      return true;
    } catch {
      return false;
    }
  }

  private async pickProvider(req: AITextRequest): Promise<AIProvider> {
    const mode = getAIMode();
    if (mode === 'cloud_byok' || mode === 'cloud_managed') {
      if (await this.cloudProvider.isAvailable()) {
        return this.cloudProvider;
      }
      return heuristicProvider;
    }

    if (await this.executorchProvider.isAvailable()) {
      return this.executorchProvider;
    }

    if (req.allowCloud && (await this.cloudProvider.isAvailable())) {
      return this.cloudProvider;
    }

    return heuristicProvider;
  }

  public async generateText(req: AITextRequest): Promise<AITextResult> {
    return executionQueue.enqueue({
      priority: req.priority,
      retryOnPreempt: req.retryOnPreempt,
      onPreempt: async () => {
        await this.activeProvider?.interruptCurrent?.();
      },
      run: async (signal) => {
        const provider = await this.pickProvider(req);
        this.activeProvider = provider;
        const isCloud = provider.id === 'cloud_gemini';
        if (isCloud) {
          this.isCloudGenerating = true;
          this.cloudError = null;
          this.notify();
        }
        try {
          return await provider.generateText({
            ...req,
            options: { ...req.options, signal },
          });
        } catch (err: any) {
          if (isCloud) {
            this.cloudError = err?.message ?? 'Cloud request failed';
          }
          throw err;
        } finally {
          if (isCloud) {
            this.isCloudGenerating = false;
            this.notify();
          }
          if (this.activeProvider === provider) {
            this.activeProvider = null;
          }
        }
      },
    });
  }

  public async streamText(
    req: AITextRequest,
    callbacks: AIStreamCallbacks
  ): Promise<AITextResult> {
    return executionQueue.enqueue({
      priority: req.priority,
      retryOnPreempt: req.retryOnPreempt,
      onPreempt: async () => {
        await this.activeProvider?.interruptCurrent?.();
      },
      run: async (signal) => {
        const provider = await this.pickProvider(req);
        this.activeProvider = provider;
        const isCloud = provider.id === 'cloud_gemini';
        if (isCloud) {
          this.isCloudGenerating = true;
          this.cloudError = null;
          this.notify();
        }
        try {
          return await provider.streamText(
            { ...req, options: { ...req.options, signal } },
            callbacks
          );
        } catch (err: any) {
          if (isCloud) {
            this.cloudError = err?.message ?? 'Cloud stream failed';
          }
          throw err;
        } finally {
          if (isCloud) {
            this.isCloudGenerating = false;
            this.notify();
          }
          if (this.activeProvider === provider) {
            this.activeProvider = null;
          }
        }
      },
    });
  }

  public async generateStructured<T>(
    req: AITextRequest,
    validate: (raw: unknown) => T | null
  ): Promise<AIStructuredResult<T>> {
    return executionQueue.enqueue({
      priority: req.priority,
      retryOnPreempt: req.retryOnPreempt,
      onPreempt: async () => {
        await this.activeProvider?.interruptCurrent?.();
      },
      run: async (signal) => {
        const provider = await this.pickProvider(req);
        this.activeProvider = provider;
        try {
          return await provider.generateStructured(
            { ...req, options: { ...req.options, signal } },
            validate
          );
        } finally {
          if (this.activeProvider === provider) {
            this.activeProvider = null;
          }
        }
      },
    });
  }

  public async interruptInteractive(): Promise<void> {
    await this.activeProvider?.interruptCurrent?.();
    await executionQueue.interruptActiveInteractive();
  }

  public async releaseOnDeviceModel(): Promise<void> {
    await resourceCoordinator.releaseSlot('llm');
  }
}

export const aiRouter = new AIRouter();

export function useAIRuntimeStatus(): AIRuntimeSnapshot {
  return useSyncExternalStore(
    aiRouter.subscribe,
    aiRouter.getSnapshot,
    aiRouter.getSnapshot
  );
}

export { getAIMode, saveByokKey, removeByokKey, refreshByokKeyFlag };
