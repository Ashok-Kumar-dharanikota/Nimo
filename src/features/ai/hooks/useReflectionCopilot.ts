import { useState, useCallback, useEffect, useRef } from 'react';
import * as Haptics from 'expo-haptics';
import { createMMKV } from 'react-native-mmkv';
import { aiRouter, useAIRuntimeStatus, type AITaskType } from '@/lib/ai';
import { useModelStore } from './useModelStore';
import { useProfileStore } from '@/features/profile/hooks/useProfileStore';

export type CopilotActionType = 'reflect' | 'deepen' | 'title' | 'reframe';

export interface CopilotWhisper {
  type: CopilotActionType;
  text: string;
  isAuto?: boolean;
  isNeural?: boolean;
  createdAt: number;
}

interface UseReflectionCopilotProps {
  content: string;
  emotion?: string | null;
  title?: string;
}

const storage = createMMKV({ id: 'nimo-copilot-settings' });
const AUTOPILOT_STORAGE_KEY = 'autopilot_mode_enabled';

const TASK_TYPE_MAP: Record<CopilotActionType, AITaskType> = {
  reflect: 'copilot_reflect',
  deepen: 'copilot_deepen',
  title: 'copilot_title',
  reframe: 'copilot_reframe',
};

/**
 * Intelligent reflection companion hook powered by the shared `aiRouter`.
 * Routes smoothly across On-Device ExecuTorch, BYOK/Cloud Gemini, and zero-download heuristics
 * without creating duplicate native model instances in RAM.
 */
export function useReflectionCopilot({
  content,
  emotion,
  title,
}: UseReflectionCopilotProps) {
  const {
    selectedModel,
    isModelActivated,
    installedModelIds,
    activateModel,
  } = useModelStore();

  const runtime = useAIRuntimeStatus();
  const { profile } = useProfileStore();

  const [isAutopilot, setIsAutopilotState] = useState<boolean>(() => {
    return storage.getBoolean(AUTOPILOT_STORAGE_KEY) ?? true;
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [activeAction, setActiveAction] = useState<CopilotActionType | null>(null);
  const [whisper, setWhisper] = useState<CopilotWhisper | null>(null);

  const trimmedContent = content.trim();
  const hasMinContent = trimmedContent.length >= 10;
  const isListening = trimmedContent.length > 0;
  const userName = profile.name ? profile.name.split(' ')[0] : 'friend';

  const isModelInstalled = installedModelIds.includes(selectedModel.id);

  // Tracking for autopilot debouncing
  const lastProcessedLength = useRef(0);
  const lastProcessedContent = useRef('');

  const toggleAutopilot = useCallback(() => {
    setIsAutopilotState((prev) => {
      const next = !prev;
      storage.set(AUTOPILOT_STORAGE_KEY, next);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      return next;
    });
  }, []);

  const clearWhisper = useCallback(() => {
    setWhisper(null);
    setActiveAction(null);
  }, []);

  const runCopilotTask = useCallback(
    async (
      type: CopilotActionType,
      systemPrompt: string,
      userPrompt: string,
      isAuto = false
    ) => {
      if (!hasMinContent) return;
      setIsGenerating(true);
      setActiveAction(type);
      if (!isAuto) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      try {
        const result = await aiRouter.generateText({
          taskType: TASK_TYPE_MAP[type],
          priority: 'interactive',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        });

        const cleaned = result.text.trim().replace(/^["']|["']$/g, '');
        const isNeural = result.provider !== 'heuristic';

        if (!isNeural) {
          await new Promise((res) => setTimeout(res, isAuto ? 250 : 350));
        }

        setWhisper({
          type,
          text: cleaned,
          isAuto,
          isNeural,
          createdAt: Date.now(),
        });
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (err) {
        console.warn('[ReflectionCopilot] AI generation error:', err);
      } finally {
        setIsGenerating(false);
      }
    },
    [hasMinContent]
  );

  const reflectBack = useCallback(
    async (isAuto = false) => {
      const moodHint = emotion ? ` (Mood: ${emotion})` : '';
      const systemPrompt = `You are Nimo for ${userName}. Write 1 warm sentence validating what they wrote${moodHint}. Do not give advice. Stop immediately.`;
      const userPrompt = `My reflection:\n"${trimmedContent}"`;
      await runCopilotTask('reflect', systemPrompt, userPrompt, isAuto);
    },
    [runCopilotTask, trimmedContent, userName, emotion]
  );

  const deepenQuestion = useCallback(
    async (isAuto = false) => {
      const systemPrompt = `You are Nimo for ${userName}. Ask ONE short introspective question about their feelings. Stop immediately.`;
      const userPrompt = `My reflection:\n"${trimmedContent}"`;
      await runCopilotTask('deepen', systemPrompt, userPrompt, isAuto);
    },
    [runCopilotTask, trimmedContent, userName]
  );

  const suggestTitle = useCallback(async () => {
    const systemPrompt =
      'Propose an evocative 3 to 5 word title for this journal entry. Output ONLY the title text. Stop immediately.';
    const userPrompt = title
      ? `Current title: "${title}"\nReflection:\n"${trimmedContent}"`
      : `Reflection:\n"${trimmedContent}"`;
    await runCopilotTask('title', systemPrompt, userPrompt, false);
  }, [runCopilotTask, trimmedContent, title]);

  const reframeThought = useCallback(async () => {
    const systemPrompt = `You are Nimo for ${userName}. Offer a 1-sentence compassionate reframe. Stop immediately.`;
    const userPrompt = `My reflection:\n"${trimmedContent}"`;
    await runCopilotTask('reframe', systemPrompt, userPrompt, false);
  }, [runCopilotTask, trimmedContent, userName]);

  const autoListen = useCallback(async () => {
    if (!hasMinContent) return;
    const lower = trimmedContent.toLowerCase();

    if (
      lower.includes('?') ||
      lower.includes('why') ||
      lower.includes('wonder') ||
      lower.includes('confused') ||
      lower.includes('unsure') ||
      lower.includes('should i')
    ) {
      await deepenQuestion(true);
    } else {
      await reflectBack(true);
    }
  }, [hasMinContent, trimmedContent, deepenQuestion, reflectBack]);

  useEffect(() => {
    if (!isAutopilot) return;
    if (trimmedContent.length < 15) return;

    const lenDiff = Math.abs(trimmedContent.length - lastProcessedLength.current);
    if (lenDiff < 10 && lastProcessedContent.current === trimmedContent) {
      return;
    }

    const timer = setTimeout(() => {
      lastProcessedLength.current = trimmedContent.length;
      lastProcessedContent.current = trimmedContent;
      void autoListen();
    }, 2500);

    return () => clearTimeout(timer);
  }, [trimmedContent, isAutopilot, autoListen]);

  const handleActivateModel = useCallback(() => {
    activateModel(selectedModel.id);
    void aiRouter.warmupOnDevice();
  }, [activateModel, selectedModel.id]);

  return {
    isAutopilot,
    toggleAutopilot,
    isGenerating,
    isNeuralReady: runtime.isReady,
    isModelInstalled,
    isModelActivated,
    downloadProgress: runtime.mode === 'on_device' ? runtime.downloadProgress : 1,
    activeAction,
    whisper,
    hasMinContent,
    isListening,
    modelName:
      runtime.mode === 'cloud_byok'
        ? 'Nimo (BYOK)'
        : runtime.mode === 'cloud_managed'
          ? 'Nimo Cloud'
          : selectedModel.name,
    reflectBack,
    deepenQuestion,
    suggestTitle,
    reframeThought,
    clearWhisper,
    activateModel: handleActivateModel,
  };
}
