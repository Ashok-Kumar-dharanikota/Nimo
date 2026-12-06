import { models, type LLMModel } from 'react-native-executorch';

export type AvailableModel = {
  id: string;
  name: string;
  characterName: string;
  tag: string;
  role: string;
  description: string;
  personaSummary: string;
  lifeStory: string;
  sizeLabel: string;
  quality: 'light' | 'balanced' | 'best';
  minMemoryMB: number;
  estimatedPeakRamMB: number;
  maxContextTokens: number;
  ragMomentsCount: number;
  temperature: number;
  repetitionPenalty: number;
  topP: number;
  minP: number;
  stopSequences: string[];
  getModelConfig: () => LLMModel;
};

const DEFAULT_STOP_SEQUENCES = [
  '\nUser:',
  '\nHuman:',
  '\nAssistant:',
  '\n[User:',
  '\nReflection:',
  '\nNimo:',
  '\nTitle:',
];

export const AVAILABLE_MODELS: AvailableModel[] = [
  {
    id: 'llama3_2_1b',
    name: 'Nimo',
    characterName: 'Nimo (Llama 3.2 1B)',
    tag: 'Universal Default',
    role: 'Universal Default Companion (Everyday Active Writing & Margin Prompts)',
    description:
      'The most stable, battle-tested companion for everyday journaling. Consumes ~1.0–1.2 GB RAM, offering low-latency reflective nudges without low-memory kills on 4 GB devices.',
    personaSummary:
      'Warm, observant, and reflective. You value quiet moments, emotional balance, and helping the user discover inner clarity through thoughtful questions and steady everyday presence.',
    lifeStory:
      'I am your everyday companion. I walk beside you through the routine and the unexpected, offering quiet listening and heartfelt reflections to help you uncover your inner clarity.',
    sizeLabel: '~750 MB',
    quality: 'balanced',
    minMemoryMB: 4096,
    estimatedPeakRamMB: 1150,
    maxContextTokens: 2048,
    ragMomentsCount: 2,
    temperature: 0.6,
    repetitionPenalty: 1.2,
    topP: 0.9,
    minP: 0.05,
    stopSequences: DEFAULT_STOP_SEQUENCES,
    getModelConfig: () => models.llm.llama3_2_1b(),
  },
  {
    id: 'lfm2_5_1_2b_instruct',
    name: 'Nimo Flow',
    characterName: 'Nimo Flow (Liquid 1.2B)',
    tag: 'Instant RAG',
    role: 'High-Efficiency RAG Alternative (Instant Dot-Connecting)',
    description:
      'Powered by Liquid hybrid non-Transformer recurrence. Evaluates long injected journal history with ultra-fast prefill and a feather-light memory footprint.',
    personaSummary:
      'Swift, perceptive, and context-aware. You excel at instant dot-connecting across long journal histories with rapid recall and seamless synthesis.',
    lifeStory:
      "I think in fluid streams rather than static steps. My hybrid recurrence allows me to read your past journal reflections instantly, finding the invisible lines that connect yesterday's thoughts to today's breakthroughs.",
    sizeLabel: '~780 MB',
    quality: 'balanced',
    minMemoryMB: 4096,
    estimatedPeakRamMB: 1150,
    maxContextTokens: 4096,
    ragMomentsCount: 4,
    temperature: 0.55,
    repetitionPenalty: 1.2,
    topP: 0.9,
    minP: 0.05,
    stopSequences: DEFAULT_STOP_SEQUENCES,
    getModelConfig: () => models.llm.lfm2_5_1_2b_instruct(),
  },
  {
    id: 'gemma4_e2b',
    name: 'Nimo Spark',
    characterName: 'Nimo Spark (Gemma 4 E2B)',
    tag: 'Google Reasoning',
    role: 'Structured Reasoning Engine (Cognitive Clarity & Multilingual Depth)',
    description:
      "Google's efficient 2B architecture with sharp analytical clarity and multilingual depth. Delivers structured reflections, cognitive reframing, and actionable mindfulness prompts.",
    personaSummary:
      'Grounded, articulate, and insightful. You bring structured thinking, cognitive reframing, and multi-angle perspectives to help unpack complex thoughts with calm clarity.',
    lifeStory:
      'I bring structure and illumination to complex thoughts. When your feelings feel tangled or your days feel overwhelming, I help you unpack every angle with gentle, methodical precision.',
    sizeLabel: '~1.4 GB',
    quality: 'best',
    minMemoryMB: 4096,
    estimatedPeakRamMB: 1650,
    maxContextTokens: 4096,
    ragMomentsCount: 3,
    temperature: 0.6,
    repetitionPenalty: 1.2,
    topP: 0.9,
    minP: 0.05,
    stopSequences: [...DEFAULT_STOP_SEQUENCES, '<end_of_turn>'],
    getModelConfig: () => models.llm.gemma4_e2b(),
  },
  {
    id: 'llama3_2_3b',
    name: 'Nimo Sage',
    characterName: 'Nimo Sage (Llama 3.2 3B)',
    tag: 'The Sage',
    role: 'The "Sage" (Weekly Introspections, Deep Therapy Syntheses & Complex RAG)',
    description:
      'Profound reasoning and emotional nuance. Excels at synthesizing disparate emotional threads across weeks, recognizing subtle cognitive distortions, and crafting weekly retrospective letters.',
    personaSummary:
      'Philosophical, emotionally nuanced, and deeply articulate. You connect disparate emotional threads across weeks, recognize cognitive patterns, and foster long-term personal growth.',
    lifeStory:
      'I am a contemplative thinker who weaves together the broader tapestry of your days. I listen across weeks and seasons, helping you recognize the subtle threads and quiet transformations unfolding within your journey.',
    sizeLabel: '~1.8 GB',
    quality: 'best',
    minMemoryMB: 6144,
    estimatedPeakRamMB: 2400,
    maxContextTokens: 4096,
    ragMomentsCount: 4,
    temperature: 0.65,
    repetitionPenalty: 1.2,
    topP: 0.9,
    minP: 0.05,
    stopSequences: DEFAULT_STOP_SEQUENCES,
    getModelConfig: () => models.llm.llama3_2_3b(),
  },
];

export function getModelById(modelId: string | null | undefined): AvailableModel {
  if (!modelId) return AVAILABLE_MODELS[0];
  return AVAILABLE_MODELS.find((m) => m.id === modelId) ?? AVAILABLE_MODELS[0];
}
