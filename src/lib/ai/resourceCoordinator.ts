import * as Device from 'expo-device';
import { AppState, type AppStateStatus, Platform } from 'react-native';
import type { AIRuntimePhase, NativeResourceSlot } from './types';

export interface ManagedSlotEntry<T = unknown> {
  slot: NativeResourceSlot;
  key: string;
  instance: T;
  ramMB: number;
  lastUsedAt: number;
  interrupt?: () => void | Promise<void>;
  dispose: () => void | Promise<void>;
}

const LOW_RAM_THRESHOLD_MB = 4096;
const HEAVY_LLM_THRESHOLD_MB = 1000;
const LLM_IDLE_EVICTION_MS = 3 * 60 * 1000; // 3 minutes

/**
 * Coordinates native AI resources (`llm`, `embeddings`, `stt`) under one RAM ceiling
 * and AppState lifecycle so heavy models never collide or get deleted mid-generation.
 */
class NativeResourceCoordinator {
  private slots = new Map<NativeResourceSlot, ManagedSlotEntry>();
  private loadingPromises = new Map<NativeResourceSlot, Promise<unknown>>();
  private activeGeneration: Promise<unknown> | null = null;
  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private appStateSub: { remove: () => void } | null = null;

  private phase: AIRuntimePhase = 'idle';
  private activeModelId: string | null = null;
  private downloadProgress = 0;
  private error: string | null = null;
  private listeners = new Set<() => void>();

  constructor() {
    this.initAppStateListener();
  }

  private initAppStateListener() {
    if (Platform.OS === 'web') return;
    try {
      this.appStateSub = AppState.addEventListener('change', (nextState: AppStateStatus) => {
        if (nextState === 'background') {
          this.handleAppBackground();
        }
      });
    } catch {
      // Ignore in non-UI / test environments
    }
  }

  private async handleAppBackground() {
    if (this.slots.has('llm')) {
      console.log('[ResourceCoordinator] App backgrounded — safely releasing LLM from RAM');
      await this.releaseSlot('llm');
    }
    if (this.slots.has('stt')) {
      await this.releaseSlot('stt');
    }
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((l) => l());
  }

  public getStatus() {
    return {
      phase: this.phase,
      activeModelId: this.activeModelId,
      downloadProgress: this.downloadProgress,
      error: this.error,
    };
  }

  public setStatus(partial: {
    phase?: AIRuntimePhase;
    activeModelId?: string | null;
    downloadProgress?: number;
    error?: string | null;
  }) {
    if (partial.phase !== undefined) this.phase = partial.phase;
    if (partial.activeModelId !== undefined) this.activeModelId = partial.activeModelId;
    if (partial.downloadProgress !== undefined) this.downloadProgress = partial.downloadProgress;
    if (partial.error !== undefined) this.error = partial.error;
    this.emit();
  }

  private getDeviceRamMB(): number {
    return Device.totalMemory ? Device.totalMemory / (1024 * 1024) : 0;
  }

  private resetIdleTimer() {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
    if (!this.slots.has('llm')) return;

    this.idleTimer = setTimeout(() => {
      if (!this.activeGeneration && this.slots.has('llm')) {
        console.log('[ResourceCoordinator] Unloading idle LLM after 3m inactivity');
        void this.releaseSlot('llm');
      }
    }, LLM_IDLE_EVICTION_MS);
  }

  /**
   * Tracks an active generation promise so `releaseSlot` always interrupts and awaits
   * completion before calling native `delete()`.
   */
  public async trackGeneration<T>(run: () => Promise<T>): Promise<T> {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }

    const promise = run();
    this.activeGeneration = promise;
    this.setStatus({ phase: 'generating' });

    try {
      return await promise;
    } finally {
      if (this.activeGeneration === promise) {
        this.activeGeneration = null;
      }
      if (this.slots.has('llm')) {
        this.setStatus({ phase: 'ready' });
        this.resetIdleTimer();
      } else {
        this.setStatus({ phase: 'idle' });
      }
    }
  }

  public getLoadedSlot<T>(slot: NativeResourceSlot): ManagedSlotEntry<T> | undefined {
    return this.slots.get(slot) as ManagedSlotEntry<T> | undefined;
  }

  /**
   * Acquires or reuses a native slot. Enforces RAM ceilings on <=4GB devices
   * by evicting auxiliary slots (`embeddings`, `stt`) before loading heavy LLMs.
   */
  public async acquireSlot<T>(config: {
    slot: NativeResourceSlot;
    key: string;
    ramMB: number;
    loader: (onProgress: (progress: number) => void) => Promise<{
      instance: T;
      interrupt?: () => void | Promise<void>;
      dispose: () => void | Promise<void>;
    }>;
  }): Promise<T> {
    const existing = this.slots.get(config.slot);
    if (existing && existing.key === config.key) {
      existing.lastUsedAt = Date.now();
      if (config.slot === 'llm') {
        this.resetIdleTimer();
      }
      return existing.instance as T;
    }

    const inFlight = this.loadingPromises.get(config.slot);
    if (inFlight) {
      await inFlight.catch(() => undefined);
      const afterWait = this.slots.get(config.slot);
      if (afterWait && afterWait.key === config.key) {
        afterWait.lastUsedAt = Date.now();
        return afterWait.instance as T;
      }
    }

    const loadTask = (async () => {
      if (existing) {
        await this.releaseSlot(config.slot);
      }

      const deviceRamMB = this.getDeviceRamMB();
      if (
        config.slot === 'llm' &&
        config.ramMB >= HEAVY_LLM_THRESHOLD_MB &&
        deviceRamMB > 0 &&
        deviceRamMB <= LOW_RAM_THRESHOLD_MB
      ) {
        if (this.slots.has('stt')) {
          console.log('[ResourceCoordinator] Low RAM ceiling: evicting STT before LLM load');
          await this.releaseSlot('stt');
        }
        if (this.slots.has('embeddings')) {
          console.log('[ResourceCoordinator] Low RAM ceiling: evicting Embeddings before LLM load');
          await this.releaseSlot('embeddings');
        }
      }

      if (config.slot === 'llm') {
        this.setStatus({
          phase: 'loading',
          activeModelId: config.key,
          downloadProgress: 0,
          error: null,
        });
      }

      const loaded = await config.loader((progress) => {
        if (config.slot === 'llm') {
          this.setStatus({
            phase: progress > 0 && progress < 1 ? 'downloading' : 'loading',
            downloadProgress: progress,
          });
        }
      });

      this.slots.set(config.slot, {
        slot: config.slot,
        key: config.key,
        instance: loaded.instance,
        ramMB: config.ramMB,
        lastUsedAt: Date.now(),
        interrupt: loaded.interrupt,
        dispose: loaded.dispose,
      });

      if (config.slot === 'llm') {
        this.setStatus({
          phase: 'ready',
          activeModelId: config.key,
          downloadProgress: 1,
          error: null,
        });
        this.resetIdleTimer();
      }

      return loaded.instance;
    })();

    this.loadingPromises.set(config.slot, loadTask);
    try {
      return await loadTask;
    } catch (err: any) {
      if (config.slot === 'llm') {
        this.setStatus({
          phase: 'error',
          error: err?.message ?? 'Failed to initialize model',
        });
      }
      throw err;
    } finally {
      if (this.loadingPromises.get(config.slot) === loadTask) {
        this.loadingPromises.delete(config.slot);
      }
    }
  }

  public async interruptSlot(slot: NativeResourceSlot): Promise<void> {
    const entry = this.slots.get(slot);
    if (!entry?.interrupt) return;
    try {
      await entry.interrupt();
    } catch (err) {
      console.warn(`[ResourceCoordinator] Interrupt warning on ${slot}:`, err);
    }
  }

  /**
   * Safely releases a native resource slot. Interrupts and awaits any active
   * LLM generation before invoking native `delete()`.
   */
  public async releaseSlot(slot: NativeResourceSlot): Promise<void> {
    if (slot === 'llm' && this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }

    const entry = this.slots.get(slot);
    if (!entry) return;

    if (slot === 'llm' && this.activeGeneration) {
      await this.interruptSlot('llm');
      try {
        await this.activeGeneration;
      } catch {
        // Generation aborted/failed; safe to proceed with native delete
      }
    }

    this.slots.delete(slot);
    try {
      await entry.dispose();
    } catch (err) {
      console.warn(`[ResourceCoordinator] Dispose warning on ${slot}:`, err);
    }

    if (slot === 'llm') {
      this.setStatus({
        phase: 'idle',
        activeModelId: null,
        downloadProgress: 0,
      });
    }
  }

  public async releaseAll(): Promise<void> {
    const keys = Array.from(this.slots.keys());
    for (const slot of keys) {
      await this.releaseSlot(slot);
    }
  }

  public destroy() {
    this.appStateSub?.remove();
    this.appStateSub = null;
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
  }
}

export const resourceCoordinator = new NativeResourceCoordinator();
