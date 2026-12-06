import { Platform } from 'react-native';
import { LLMModule, type Message } from 'react-native-executorch';
import { getModelById, type AvailableModel } from '../modelCatalog';
import { resourceCoordinator } from '../resourceCoordinator';
import { repairAndParseJson, stripStopSequences } from '../textSanitizer';
import type {
  AIProvider,
  AIStreamCallbacks,
  AIStructuredResult,
  AITextRequest,
  AITextResult,
} from '../types';

export interface ExecuTorchProviderConfig {
  getSelectedModelId: () => string;
  isModelEnabled: () => boolean;
}

/**
 * Wraps PyTorch ExecuTorch `LLMModule` behind the shared `AIProvider` contract.
 * Coordinates RAM & `AppState` lifecycle via `resourceCoordinator`.
 */
export class ExecuTorchProvider implements AIProvider {
  public readonly id = 'executorch' as const;
  private config: ExecuTorchProviderConfig;
  private activeTokenHandler: ((token: string) => void) | null = null;

  constructor(config: ExecuTorchProviderConfig) {
    this.config = config;
  }

  public async isAvailable(): Promise<boolean> {
    return Platform.OS !== 'web' && this.config.isModelEnabled();
  }

  public async warmup(): Promise<void> {
    await this.ensureModelLoaded();
  }

  private async ensureModelLoaded(): Promise<{ llm: LLMModule; model: AvailableModel }> {
    const model = getModelById(this.config.getSelectedModelId());
    const llm = await resourceCoordinator.acquireSlot<LLMModule>({
      slot: 'llm',
      key: model.id,
      ramMB: model.estimatedPeakRamMB,
      loader: async (onProgress) => {
        const instance = await LLMModule.fromModelName(
          model.getModelConfig(),
          onProgress,
          (token) => {
            this.activeTokenHandler?.(token);
          }
        );

        return {
          instance,
          interrupt: () => instance.interrupt(),
          dispose: () => instance.delete(),
        };
      },
    });

    return { llm, model };
  }

  private mapMessages(req: AITextRequest): Message[] {
    return req.messages.map((m) => ({
      role: m.role,
      content: m.content,
      ...(m.mediaPath ? { mediaPath: m.mediaPath } : {}),
    }));
  }

  public async interruptCurrent(): Promise<void> {
    await resourceCoordinator.interruptSlot('llm');
  }

  public async streamText(
    req: AITextRequest,
    callbacks: AIStreamCallbacks
  ): Promise<AITextResult> {
    const { llm, model } = await this.ensureModelLoaded();
    const stopSequences = req.options?.stopSequences ?? model.stopSequences;

    llm.configure({
      generationConfig: {
        temperature: req.options?.temperature ?? model.temperature,
        repetitionPenalty: req.options?.repetitionPenalty ?? model.repetitionPenalty,
        topP: req.options?.topP ?? model.topP,
        minP: req.options?.minP ?? model.minP,
      },
    });

    let accumulated = '';
    let interrupted = false;

    const abortListener = () => {
      interrupted = true;
      llm.interrupt();
    };
    req.options?.signal?.addEventListener('abort', abortListener);

    this.activeTokenHandler = (token: string) => {
      if (interrupted) return;
      accumulated += token;
      const { cleaned, hitStop } = stripStopSequences(accumulated, stopSequences);
      if (hitStop) {
        interrupted = true;
        llm.interrupt();
        callbacks.onToken('', cleaned);
        return;
      }
      callbacks.onToken(token, cleaned);
    };
    llm.setTokenCallback({
      tokenCallback: (token: string) => {
        this.activeTokenHandler?.(token);
      },
    });

    try {
      const raw = await resourceCoordinator.trackGeneration(() =>
        llm.generate(this.mapMessages(req))
      );
      const finalRaw = accumulated || raw;
      const { cleaned } = stripStopSequences(finalRaw, stopSequences);
      return {
        text: cleaned.trim(),
        provider: this.id,
        modelId: model.id,
        interrupted,
      };
    } finally {
      this.activeTokenHandler = null;
      req.options?.signal?.removeEventListener('abort', abortListener);
    }
  }

  public async generateText(req: AITextRequest): Promise<AITextResult> {
    return this.streamText(req, { onToken: () => undefined });
  }

  public async generateStructured<T>(
    req: AITextRequest,
    validate: (raw: unknown) => T | null
  ): Promise<AIStructuredResult<T>> {
    const result = await this.generateText(req);
    return {
      data: repairAndParseJson(result.text, validate),
      rawText: result.text,
      provider: this.id,
    };
  }
}
