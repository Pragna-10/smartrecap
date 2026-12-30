import { config } from '../config.js';
import type {
  ActionItem,
  StructuredNotes,
  TranscriptSegment,
  TranslatedNotes,
  TranslatedSegment,
  TranslationTone,
} from '../../../shared/types.js';
import {
  type ActionItemsResult,
  type AIProvider,
  type AnalysisResult,
  estimateCostUsd,
  estimateTokens,
  ProviderError,
  type SummaryResult,
  type TranscriptionResult,
  type TranslateNotesResult,
  type TranslateSegmentsResult,
} from './base.js';
import {
  buildSummaryUserPrompt,
  buildTranslationPrompt,
  normalizeStructuredNotes,
  normalizeTranslatedNotes,
  parseJsonFromModel,
  SUMMARY_SYSTEM_PROMPT,
} from './prompts.js';

export class AnthropicProvider implements AIProvider {
  readonly name = 'anthropic' as const;

  isConfigured(): boolean {
    return Boolean(config.anthropicApiKey.trim());
  }

  private assertConfigured() {
    if (!this.isConfigured()) {
      throw new ProviderError(
        'ANTHROPIC_API_KEY is not configured in backend environment.',
        'anthropic',
        400,
        'MISSING_API_KEY',
        false
      );
    }
  }

  private async messageJson<T>(system: string, user: string): Promise<{ data: T; tokens: number }> {
    this.assertConfigured();
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': config.anthropicApiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: config.anthropicModel,
        max_tokens: 4096,
        temperature: 0.2,
        system,
        messages: [{ role: 'user', content: user }],
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new ProviderError(
        `Anthropic API error (${res.status}): ${text}`,
        'anthropic',
        res.status,
        res.status === 429 ? 'RATE_LIMITED' : 'ANTHROPIC_ERROR',
        res.status === 429 || res.status >= 500
      );
    }

    const json = (await res.json()) as {
      content?: Array<{ type: string; text?: string }>;
      usage?: { input_tokens?: number; output_tokens?: number };
    };
    const text = json.content?.find((c) => c.type === 'text')?.text ?? '{}';
    const tokens =
      (json.usage?.input_tokens ?? 0) + (json.usage?.output_tokens ?? 0) ||
      estimateTokens(system + user + text);

    return { data: parseJsonFromModel<T>(text, 'anthropic'), tokens };
  }

  async transcribeAudio(): Promise<TranscriptionResult> {
    throw new ProviderError(
      'Anthropic does not provide native speech-to-text. Configure OpenAI, Google, or Demo for STT.',
      'anthropic',
      400,
      'UNSUPPORTED_CAPABILITY',
      false
    );
  }

  async summarizeMeeting(transcript: TranscriptSegment[], title?: string): Promise<SummaryResult> {
    const start = Date.now();
    const { data, tokens } = await this.messageJson<Partial<StructuredNotes>>(
      SUMMARY_SYSTEM_PROMPT,
      buildSummaryUserPrompt(transcript, title)
    );
    return {
      notes: normalizeStructuredNotes(data, 'anthropic'),
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'anthropic'),
        latencyMs: Date.now() - start,
        providerUsed: 'anthropic',
      },
    };
  }

  async extractActionItems(transcript: TranscriptSegment[]): Promise<ActionItemsResult> {
    const start = Date.now();
    const { data, tokens } = await this.messageJson<{ actionItems: ActionItem[] }>(
      'Extract explicit action items as JSON {"actionItems":[{"id","task","owner","deadline","completed":false,"timestampRef","priority"}]}. Use "Not specified" when missing.',
      buildSummaryUserPrompt(transcript)
    );
    return {
      actionItems: Array.isArray(data.actionItems) ? data.actionItems : [],
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'anthropic'),
        latencyMs: Date.now() - start,
        providerUsed: 'anthropic',
      },
    };
  }

  async translateSegments(
    segments: TranscriptSegment[],
    targetLanguage: string,
    tone: TranslationTone
  ): Promise<TranslateSegmentsResult> {
    const start = Date.now();
    const payload = segments.map((s) => ({ id: s.id, text: s.text }));
    const { data, tokens } = await this.messageJson<{ translations: Record<string, string> }>(
      'Return ONLY JSON: {"translations": {"<segmentId>": "<translatedText>"}}.',
      buildTranslationPrompt(targetLanguage, tone, JSON.stringify(payload))
    );
    const out: Record<string, TranslatedSegment> = {};
    for (const seg of segments) {
      out[seg.id] = {
        segmentId: seg.id,
        translatedText: data.translations?.[seg.id] ?? seg.text,
        providerUsed: 'anthropic',
      };
    }
    return {
      segments: out,
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'anthropic'),
        latencyMs: Date.now() - start,
        providerUsed: 'anthropic',
      },
    };
  }

  async translateNotes(
    notes: StructuredNotes,
    targetLanguage: string,
    tone: TranslationTone
  ): Promise<TranslateNotesResult> {
    const start = Date.now();
    const payload = {
      executiveSummary: notes.executiveSummary,
      meetingObjective: notes.meetingObjective,
      decisionsMade: notes.decisionsMade.map((d) => d.decision),
      actionItems: notes.actionItems.map((a) => `${a.task} (${a.owner} - ${a.deadline})`),
      keyTakeaways: notes.keyTakeaways,
    };
    const { data, tokens } = await this.messageJson<Partial<TranslatedNotes>>(
      'Return ONLY valid JSON matching the input keys.',
      buildTranslationPrompt(targetLanguage, tone, JSON.stringify(payload))
    );
    return {
      notes: normalizeTranslatedNotes(data, 'anthropic'),
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'anthropic'),
        latencyMs: Date.now() - start,
        providerUsed: 'anthropic',
      },
    };
  }

  async analyzeTranscript(transcript: TranscriptSegment[]): Promise<AnalysisResult> {
    const start = Date.now();
    const speakerTurns: Record<string, number> = {};
    let wordCount = 0;
    for (const s of transcript) {
      speakerTurns[s.speaker] = (speakerTurns[s.speaker] ?? 0) + 1;
      wordCount += s.text.trim().split(/\s+/).filter(Boolean).length;
    }
    const { data, tokens } = await this.messageJson<{
      sentiment: 'positive' | 'neutral' | 'mixed' | 'tense';
      topics: string[];
    }>(
      'Return ONLY JSON: {"sentiment":"positive|neutral|mixed|tense","topics":["string"]}.',
      buildSummaryUserPrompt(transcript)
    );
    return {
      sentiment: data.sentiment ?? 'neutral',
      topics: Array.isArray(data.topics) ? data.topics : [],
      speakerTurns,
      wordCount,
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'anthropic'),
        latencyMs: Date.now() - start,
        providerUsed: 'anthropic',
      },
    };
  }
}
