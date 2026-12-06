export type AIMode = 'on_device' | 'cloud_managed' | 'cloud_byok';

export type AIJobPriority = 'interactive' | 'normal' | 'background';

export type AIProviderId = 'executorch' | 'cloud_gemini' | 'heuristic';

export type NativeResourceSlot = 'llm' | 'embeddings' | 'stt';

export type AIRuntimePhase =
  | 'idle'
  | 'downloading'
  | 'loading'
  | 'ready'
  | 'generating'
  | 'error';

export type AITaskType =
  | 'chat'
  | 'copilot_reflect'
  | 'copilot_deepen'
  | 'copilot_title'
  | 'copilot_reframe'
  | 'prompt'
  | 'summary'
  | 'enrichment';

export interface AIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
  mediaPath?: string;
}

export interface AIGenerationOptions {
  temperature?: number;
  topP?: number;
  minP?: number;
  repetitionPenalty?: number;
  maxTokens?: number;
  stopSequences?: string[];
  signal?: AbortSignal;
}

export interface AITextRequest {
  taskType: AITaskType;
  messages: AIMessage[];
  priority: AIJobPriority;
  options?: AIGenerationOptions;
  /** Optional explicit cloud override; defaults to current user AIMode. */
  allowCloud?: boolean;
  /** When true, interrupted background work can be re-queued once idle. */
  retryOnPreempt?: boolean;
}

export interface AITextResult {
  text: string;
  provider: AIProviderId;
  modelId: string;
  interrupted?: boolean;
}

export interface AIStreamCallbacks {
  onToken: (token: string, accumulated: string) => void;
}

export interface AIStructuredResult<T> {
  data: T | null;
  rawText: string;
  provider: AIProviderId;
}

export interface AIRuntimeSnapshot {
  mode: AIMode;
  phase: AIRuntimePhase;
  activeModelId: string | null;
  downloadProgress: number;
  error: string | null;
  isReady: boolean;
  isGenerating: boolean;
  hasByokKey: boolean;
}

export interface AIProvider {
  readonly id: AIProviderId;
  isAvailable(req: AITextRequest): Promise<boolean>;
  generateText(req: AITextRequest): Promise<AITextResult>;
  streamText(req: AITextRequest, callbacks: AIStreamCallbacks): Promise<AITextResult>;
  generateStructured<T>(
    req: AITextRequest,
    validate: (raw: unknown) => T | null
  ): Promise<AIStructuredResult<T>>;
  interruptCurrent?(): Promise<void>;
}
