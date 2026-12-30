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

export class GoogleGeminiProvider implements AIProvider {
  readonly name = 'google' as const;

  isConfigured(): boolean {
    return Boolean(config.googleApiKey.trim());
  }

  private assertConfigured() {
    if (!this.isConfigured()) {
      throw new ProviderError(
        'GOOGLE_API_KEY is not configured in backend environment.',
        'google',
        400,
        'MISSING_API_KEY',
        false
      );
    }
  }

  private async generateJson<T>(
    system: string,
    parts: Array<{ text?: string; inline_data?: { mime_type: string; data: string } }>
  ): Promise<{ data: T; tokens: number }> {
    this.assertConfigured();
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.googleModel}:generateContent?key=${encodeURIComponent(config.googleApiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new ProviderError(
        `Google Gemini API error (${res.status}): ${text}`,
        'google',
        res.status,
        res.status === 429 ? 'RATE_LIMITED' : 'GOOGLE_ERROR',
        res.status === 429 || res.status >= 500
      );
    }

    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      usageMetadata?: { totalTokenCount?: number };
    };
    const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    const tokens = json.usageMetadata?.totalTokenCount ?? estimateTokens(rawText);
    return { data: parseJsonFromModel<T>(rawText, 'google'), tokens };
  }

  async transcribeAudio(
    audioBuffer: Buffer,
    mimeType: string,
    languageHint = 'en'
  ): Promise<TranscriptionResult> {
    const start = Date.now();
    const base64Audio = audioBuffer.toString('base64');
    const { data, tokens } = await this.generateJson<{
      detectedLanguage?: string;
      segments?: Array<{ timestamp: string; speaker: string; text: string; startTimeSec?: number; endTimeSec?: number }>;
    }>(
      'Transcribe the audio into timestamped JSON: {"detectedLanguage":"code","segments":[{"timestamp":"MM:SS","speaker":"Speaker 1","text":"...","startTimeSec":0,"endTimeSec":5}]}.',
      [
        { text: `Language hint: ${languageHint}` },
        { inline_data: { mime_type: mimeType || 'audio/webm', data: base64Audio } },
      ]
    );

    const segments: TranscriptSegment[] = (data.segments ?? []).map((s, idx) => ({
      id: `seg-${idx + 1}-${Date.now()}`,
      startTimeSec: s.startTimeSec ?? idx * 5,
      endTimeSec: s.endTimeSec ?? (idx + 1) * 5,
      timestamp: s.timestamp || '00:00',
      speaker: s.speaker || 'Speaker 1',
      text: s.text,
      language: data.detectedLanguage ?? languageHint,
    }));

    return {
      segments,
      detectedLanguage: data.detectedLanguage ?? languageHint,
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'google'),
        latencyMs: Date.now() - start,
        providerUsed: 'google',
      },
    };
  }

  async summarizeMeeting(transcript: TranscriptSegment[], title?: string): Promise<SummaryResult> {
    const start = Date.now();
    const { data, tokens } = await this.generateJson<Partial<StructuredNotes>>(
      SUMMARY_SYSTEM_PROMPT,
      [{ text: buildSummaryUserPrompt(transcript, title) }]
    );
    return {
      notes: normalizeStructuredNotes(data, 'google'),
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'google'),
        latencyMs: Date.now() - start,
        providerUsed: 'google',
      },
    };
  }

  async extractActionItems(transcript: TranscriptSegment[]): Promise<ActionItemsResult> {
    const start = Date.now();
    const { data, tokens } = await this.generateJson<{ actionItems: ActionItem[] }>(
      'Extract explicit action items as JSON {"actionItems":[{"id","task","owner","deadline","completed":false,"timestampRef","priority"}]}. Use "Not specified" when missing.',
      [{ text: buildSummaryUserPrompt(transcript) }]
    );
    return {
      actionItems: Array.isArray(data.actionItems) ? data.actionItems : [],
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'google'),
        latencyMs: Date.now() - start,
        providerUsed: 'google',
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
    const { data, tokens } = await this.generateJson<{ translations: Record<string, string> }>(
      'Return ONLY JSON: {"translations": {"<segmentId>": "<translatedText>"}}.',
      [{ text: buildTranslationPrompt(targetLanguage, tone, JSON.stringify(payload)) }]
    );
    const out: Record<string, TranslatedSegment> = {};
    for (const seg of segments) {
      out[seg.id] = {
        segmentId: seg.id,
        translatedText: data.translations?.[seg.id] ?? seg.text,
        providerUsed: 'google',
      };
    }
    return {
      segments: out,
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'google'),
        latencyMs: Date.now() - start,
        providerUsed: 'google',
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
    const { data, tokens } = await this.generateJson<Partial<TranslatedNotes>>(
      'Return ONLY valid JSON matching the input keys.',
      [{ text: buildTranslationPrompt(targetLanguage, tone, JSON.stringify(payload)) }]
    );
    return {
      notes: normalizeTranslatedNotes(data, 'google'),
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'google'),
        latencyMs: Date.now() - start,
        providerUsed: 'google',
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
    const { data, tokens } = await this.generateJson<{
      sentiment: 'positive' | 'neutral' | 'mixed' | 'tense';
      topics: string[];
    }>(
      'Return ONLY JSON: {"sentiment":"positive|neutral|mixed|tense","topics":["string"]}.',
      [{ text: buildSummaryUserPrompt(transcript) }]
    );
    return {
      sentiment: data.sentiment ?? 'neutral',
      topics: Array.isArray(data.topics) ? data.topics : [],
      speakerTurns,
      wordCount,
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'google'),
        latencyMs: Date.now() - start,
        providerUsed: 'google',
      },
    };
  }
}
