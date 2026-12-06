import { useSyncExternalStore } from 'react';
import { executionQueue } from './executionQueue';
import { GeminiCloudProvider } from './providers/geminiCloudProvider';
import { heuristicProvider } from './providers/heuristicProvider';
import {
  getAIMode,
  hasByokKeyCached,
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

class WebAIRouter {
  private cloudProvider = new GeminiCloudProvider({
    getMode: getAIMode,
    getManagedProxyUrl,
  });

  private isGenerating = false;
  private error: string | null = null;
  private listeners = new Set<() => void>();
  private cachedSnapshot: AIRuntimeSnapshot;

  constructor() {
    this.cachedSnapshot = this.computeSnapshot();
    subscribeAIRuntimeConfig(() => this.notify());
    void refreshByokKeyFlag();
  }

  private computeSnapshot(): AIRuntimeSnapshot {
    const mode = getAIMode();
    const hasByokKey = hasByokKeyCached();
    const isCloud = mode === 'cloud_byok' || mode === 'cloud_managed';
    const isReady = isCloud ? (mode === 'cloud_byok' ? hasByokKey : Boolean(getManagedProxyUrl())) : true;

    return {
      mode,
      phase: this.error ? 'error' : this.isGenerating ? 'generating' : isReady ? 'ready' : 'idle',
      activeModelId: isCloud ? mode : 'local-heuristic',
      downloadProgress: 1,
      error: this.error,
      isReady,
      isGenerating: this.isGenerating,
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
    this.error = null;
    setAIModePref(mode);
    this.notify();
  }

  public async warmupOnDevice(): Promise<void> {
    // No-op on web
  }

  public async ensureOnDeviceReady(): Promise<boolean> {
    return true;
  }

  private async pickProvider(): Promise<AIProvider> {
    if (await this.cloudProvider.isAvailable()) {
      return this.cloudProvider;
    }
    return heuristicProvider;
  }

  public async generateText(req: AITextRequest): Promise<AITextResult> {
    return executionQueue.enqueue({
      priority: req.priority,
      run: async (signal) => {
        const provider = await this.pickProvider();
        this.isGenerating = true;
        this.notify();
        try {
          return await provider.generateText({
            ...req,
            options: { ...req.options, signal },
          });
        } finally {
          this.isGenerating = false;
          this.notify();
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
      run: async (signal) => {
        const provider = await this.pickProvider();
        this.isGenerating = true;
        this.notify();
        try {
          return await provider.streamText(
            { ...req, options: { ...req.options, signal } },
            callbacks
          );
        } finally {
          this.isGenerating = false;
          this.notify();
        }
      },
    });
  }

  public async generateStructured<T>(
    req: AITextRequest,
    validate: (raw: unknown) => T | null
  ): Promise<AIStructuredResult<T>> {
    const provider = await this.pickProvider();
    return provider.generateStructured(req, validate);
  }

  public async interruptInteractive(): Promise<void> {
    await this.cloudProvider.interruptCurrent();
    await executionQueue.interruptActiveInteractive();
  }

  public async releaseOnDeviceModel(): Promise<void> {
    // No-op on web
  }
}

export const aiRouter = new WebAIRouter();

export function useAIRuntimeStatus(): AIRuntimeSnapshot {
  return useSyncExternalStore(
    aiRouter.subscribe,
    aiRouter.getSnapshot,
    aiRouter.getSnapshot
  );
}

export { getAIMode, saveByokKey, removeByokKey, refreshByokKeyFlag };
