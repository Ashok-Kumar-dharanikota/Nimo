import { getByokApiKey } from '../secretStore';
import { repairAndParseJson } from '../textSanitizer';
import type {
  AIMode,
  AIProvider,
  AIStreamCallbacks,
  AIStructuredResult,
  AITextRequest,
  AITextResult,
} from '../types';

const GEMINI_INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const GEMINI_API_REVISION = '2026-05-20';
const DEFAULT_GEMINI_MODEL = 'gemini-3.6-flash';

export interface GeminiCloudProviderConfig {
  getMode: () => AIMode;
  getManagedProxyUrl?: () => string | null;
  getManagedAuthToken?: () => string | null;
}

function splitSystemAndInput(req: AITextRequest): {
  systemInstruction?: string;
  input: string;
} {
  const systemParts: string[] = [];
  const turnLines: string[] = [];

  for (const msg of req.messages) {
    if (msg.role === 'system') {
      systemParts.push(msg.content.trim());
    } else if (req.messages.filter((m) => m.role !== 'system').length === 1) {
      turnLines.push(msg.content);
    } else {
      const label = msg.role === 'user' ? 'User' : 'Assistant';
      turnLines.push(`${label}: ${msg.content}`);
    }
  }

  return {
    systemInstruction: systemParts.length > 0 ? systemParts.join('\n\n') : undefined,
    input: turnLines.join('\n\n'),
  };
}

function extractTextFromInteractionResponse(json: any): string {
  if (typeof json?.output_text === 'string' && json.output_text.trim()) {
    return json.output_text.trim();
  }
  const steps = Array.isArray(json?.steps) ? json.steps : [];
  const parts: string[] = [];
  for (const step of steps) {
    if (step?.type === 'model_output' && Array.isArray(step.content)) {
      for (const block of step.content) {
        if (block?.type === 'text' && typeof block.text === 'string') {
          parts.push(block.text);
        }
      }
    }
  }
  return parts.join('').trim();
}

/**
 * Cloud Gemini provider supporting both BYOK (direct Interactions API with user's key)
 * and Managed Cloud (Supabase Edge Function proxy in Phase 3).
 * Never stores prompts on the server (`store: false`).
 */
export class GeminiCloudProvider implements AIProvider {
  public readonly id = 'cloud_gemini' as const;
  private config: GeminiCloudProviderConfig;
  private activeAbortController: AbortController | null = null;

  constructor(config: GeminiCloudProviderConfig) {
    this.config = config;
  }

  public async isAvailable(): Promise<boolean> {
    const mode = this.config.getMode();
    if (mode === 'cloud_byok') {
      const key = await getByokApiKey();
      return Boolean(key && key.trim().length > 0);
    }
    if (mode === 'cloud_managed') {
      const proxyUrl = this.config.getManagedProxyUrl?.();
      return Boolean(proxyUrl);
    }
    return false;
  }

  public async interruptCurrent(): Promise<void> {
    this.activeAbortController?.abort();
    this.activeAbortController = null;
  }

  private async resolveEndpointAndHeaders(stream: boolean): Promise<{
    url: string;
    headers: Record<string, string>;
  }> {
    const mode = this.config.getMode();
    if (mode === 'cloud_byok') {
      const apiKey = await getByokApiKey();
      if (!apiKey) {
        throw new Error('No BYOK Gemini API key configured.');
      }
      return {
        url: stream ? `${GEMINI_INTERACTIONS_URL}?alt=sse` : GEMINI_INTERACTIONS_URL,
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
          'Api-Revision': GEMINI_API_REVISION,
        },
      };
    }

    const proxyUrl = this.config.getManagedProxyUrl?.();
    if (!proxyUrl) {
      throw new Error('Managed Cloud AI proxy is not configured yet.');
    }
    const authToken = this.config.getManagedAuthToken?.();
    return {
      url: proxyUrl,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
    };
  }

  private buildBody(req: AITextRequest, stream: boolean): Record<string, unknown> {
    const { systemInstruction, input } = splitSystemAndInput(req);
    return {
      model: DEFAULT_GEMINI_MODEL,
      input,
      ...(systemInstruction ? { system_instruction: systemInstruction } : {}),
      store: false,
      stream,
      ...(req.options?.maxTokens
        ? { generation_config: { max_output_tokens: req.options.maxTokens } }
        : {}),
    };
  }

  public async generateText(req: AITextRequest): Promise<AITextResult> {
    const controller = new AbortController();
    this.activeAbortController = controller;
    const externalAbort = () => controller.abort();
    req.options?.signal?.addEventListener('abort', externalAbort);

    try {
      const { url, headers } = await this.resolveEndpointAndHeaders(false);
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(this.buildBody(req, false)),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        throw new Error(`Gemini request failed (${response.status}): ${errText || response.statusText}`);
      }

      const json = await response.json();
      return {
        text: extractTextFromInteractionResponse(json),
        provider: this.id,
        modelId: DEFAULT_GEMINI_MODEL,
      };
    } finally {
      if (this.activeAbortController === controller) {
        this.activeAbortController = null;
      }
      req.options?.signal?.removeEventListener('abort', externalAbort);
    }
  }

  public async streamText(
    req: AITextRequest,
    callbacks: AIStreamCallbacks
  ): Promise<AITextResult> {
    const controller = new AbortController();
    this.activeAbortController = controller;
    const externalAbort = () => controller.abort();
    req.options?.signal?.addEventListener('abort', externalAbort);

    try {
      const { url, headers } = await this.resolveEndpointAndHeaders(true);
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          ...headers,
          Accept: 'text/event-stream',
        },
        body: JSON.stringify(this.buildBody(req, true)),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        throw new Error(`Gemini stream failed (${response.status}): ${errText || response.statusText}`);
      }

      if (!response.body || typeof response.body.getReader !== 'function') {
        const fallback = await this.generateText(req);
        callbacks.onToken(fallback.text, fallback.text);
        return fallback;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let sseBuffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        sseBuffer += decoder.decode(value, { stream: true });
        const lines = sseBuffer.split('\n');
        sseBuffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const payload = trimmed.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;

          try {
            const event = JSON.parse(payload);
            if (event?.event_type === 'step.delta' && event?.delta?.type === 'text') {
              const deltaText = String(event.delta.text ?? '');
              if (deltaText) {
                accumulated += deltaText;
                callbacks.onToken(deltaText, accumulated);
              }
            }
          } catch {
            // Ignore partial/malformed SSE frames
          }
        }
      }

      return {
        text: accumulated.trim(),
        provider: this.id,
        modelId: DEFAULT_GEMINI_MODEL,
      };
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        return {
          text: '',
          provider: this.id,
          modelId: DEFAULT_GEMINI_MODEL,
          interrupted: true,
        };
      }
      throw err;
    } finally {
      if (this.activeAbortController === controller) {
        this.activeAbortController = null;
      }
      req.options?.signal?.removeEventListener('abort', externalAbort);
    }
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
