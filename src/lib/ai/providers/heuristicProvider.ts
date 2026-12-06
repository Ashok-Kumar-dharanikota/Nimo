import { getRandomPrompt } from '@/constants/prompts';
import type {
  AIProvider,
  AIStreamCallbacks,
  AIStructuredResult,
  AITextRequest,
  AITextResult,
} from '../types';

function extractLastUserText(req: AITextRequest): string {
  for (let i = req.messages.length - 1; i >= 0; i--) {
    if (req.messages[i].role === 'user') {
      return req.messages[i].content.trim();
    }
  }
  return '';
}

function buildReflectReply(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('tired') || lower.includes('exhausted') || lower.includes('burnout')) {
    return 'I hear how much energy you gave away today. Rest is not a reward you have to earn—it is a need your body is asking for.';
  }
  if (lower.includes('grateful') || lower.includes('happy') || lower.includes('joy')) {
    return 'It is wonderful how your heart paused to notice this warmth. Savoring small joys like this is how quiet resilience is built.';
  }
  if (lower.includes('overwhelmed') || lower.includes('stress') || lower.includes('anxious')) {
    return "There is a lot moving through your space right now. Take one slow breath—you don't have to carry everything all at once.";
  }
  return 'I am listening closely. Putting these honest words onto the page is a quiet act of honoring your experience.';
}

function buildDeepenReply(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('work') || lower.includes('deadline') || lower.includes('meeting')) {
    return 'What boundary or moment of grace could protect your peace the next time this comes up?';
  }
  if (lower.includes('felt') || lower.includes('feeling')) {
    return 'If that emotion had a voice right now, what does it feel most in need of?';
  }
  return 'What is one small thing about this moment you want your future self to remember?';
}

function buildTitleReply(text: string): string {
  const stopWords = new Set(['this', 'that', 'with', 'from', 'have', 'were', 'just', 'about', 'today']);
  const words = text
    .replace(/^My reflection:\s*"?/i, '')
    .replace(/^Reflection:\s*"?/i, '')
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z]/g, ''))
    .filter((w) => w.length > 3 && !stopWords.has(w.toLowerCase()));

  if (words.length >= 2) {
    const sample = words
      .slice(0, 2)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
    return `Reflections on ${sample.join(' & ')}`;
  }
  return 'A Moment of Quiet Clarity';
}

function buildReframeReply(): string {
  const reframes = [
    "What if this challenge isn't an obstacle in your path, but the very place where your deeper strength is forming?",
    "You don't have to be finished or flawless today. Progress often looks like simply staying tender with yourself.",
    'This feeling is a visitor, not your permanent home. It is allowed to pass through without defining who you are.',
  ];
  return reframes[Math.floor(Math.random() * reframes.length)];
}

/**
 * Deterministic zero-download AI fallback so Nimo stays responsive on day 1,
 * offline without downloaded weights, or on web previews.
 */
export class HeuristicProvider implements AIProvider {
  public readonly id = 'heuristic' as const;

  public async isAvailable(): Promise<boolean> {
    return true;
  }

  public async generateText(req: AITextRequest): Promise<AITextResult> {
    const userText = extractLastUserText(req);
    let text = '';

    switch (req.taskType) {
      case 'copilot_reflect':
        text = buildReflectReply(userText);
        break;
      case 'copilot_deepen':
        text = buildDeepenReply(userText);
        break;
      case 'copilot_title':
        text = buildTitleReply(userText);
        break;
      case 'copilot_reframe':
        text = buildReframeReply();
        break;
      case 'prompt':
        text = getRandomPrompt().prompt;
        break;
      case 'chat':
        text =
          'I am here listening with you. Download an on-device companion or enable Cloud AI / BYOK in Settings whenever you want deeper conversations.';
        break;
      default:
        text = buildReflectReply(userText);
        break;
    }

    return {
      text,
      provider: this.id,
      modelId: 'local-heuristic',
    };
  }

  public async streamText(
    req: AITextRequest,
    callbacks: AIStreamCallbacks
  ): Promise<AITextResult> {
    const result = await this.generateText(req);
    callbacks.onToken(result.text, result.text);
    return result;
  }

  public async generateStructured<T>(
    req: AITextRequest,
    validate: (raw: unknown) => T | null
  ): Promise<AIStructuredResult<T>> {
    const result = await this.generateText(req);
    return {
      data: validate({ text: result.text }),
      rawText: result.text,
      provider: this.id,
    };
  }
}

export const heuristicProvider = new HeuristicProvider();
