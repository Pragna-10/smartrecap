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

export class OpenAIProvider implements AIProvider {
  readonly name = 'openai' as const;

  isConfigured(): boolean {
    return Boolean(config.openaiApiKey.trim());
  }

  private assertConfigured() {
    if (!this.isConfigured()) {
      throw new ProviderError(
        'OPENAI_API_KEY is not configured in backend environment.',
        'openai',
        400,
        'MISSING_API_KEY',
        false
      );
    }
  }

  private async chatJson<T>(system: string, user: string): Promise<{ data: T; tokens: number }> {
    this.assertConfigured();
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: config.openaiLlmModel,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new ProviderError(
        `OpenAI API error (${res.status}): ${text}`,
        'openai',
        res.status,
        res.status === 429 ? 'RATE_LIMITED' : 'OPENAI_ERROR',
        res.status === 429 || res.status >= 500
      );
    }

    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { total_tokens?: number };
    };
    const content = json.choices?.[0]?.message?.content ?? '{}';
    const tokens = json.usage?.total_tokens ?? estimateTokens(system + user + content);
    return { data: parseJsonFromModel<T>(content, 'openai'), tokens };
  }

  async transcribeAudio(
    audioBuffer: Buffer,
    mimeType: string,
    languageHint?: string
  ): Promise<TranscriptionResult> {
    this.assertConfigured();
    const start = Date.now();
    const form = new FormData();
    const blob = new Blob([new Uint8Array(audioBuffer)], { type: mimeType || 'audio/webm' });
    form.append('file', blob, 'meeting-audio.webm');
    form.append('model', config.openaiSttModel);
    form.append('response_format', 'verbose_json');
    if (languageHint && languageHint !== 'auto') {
      form.append('language', languageHint.split('-')[0]);
    }

    const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${config.openaiApiKey}` },
      body: form,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new ProviderError(
        `OpenAI Whisper error (${res.status}): ${errText}`,
        'openai',
        res.status,
        'STT_ERROR',
        res.status === 429 || res.status >= 500
      );
    }

    const json = (await res.json()) as {
      language?: string;
      text?: string;
      segments?: Array<{ start: number; end: number; text: string; avg_logprob?: number }>;
    };

    const segments: TranscriptSegment[] = (json.segments ?? []).map((s, idx) => {
      const mins = Math.floor(s.start / 60);
      const secs = Math.floor(s.start % 60);
      const timestamp = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      return {
        id: `seg-${idx + 1}-${Date.now()}`,
        startTimeSec: s.start,
        endTimeSec: s.end,
        timestamp,
        speaker: 'Speaker',
        text: s.text.trim(),
        confidence:
          typeof s.avg_logprob === 'number'
            ? Number(Math.max(0, Math.min(1, Math.exp(s.avg_logprob))).toFixed(2))
            : undefined,
        language: json.language ?? languageHint,
      };
    });

    if (segments.length === 0 && json.text) {
      segments.push({
        id: `seg-1-${Date.now()}`,
        startTimeSec: 0,
        endTimeSec: 0,
        timestamp: '00:00',
        speaker: 'Speaker',
        text: json.text.trim(),
        language: json.language ?? languageHint,
      });
    }

    const tokens = estimateTokens(segments.map((s) => s.text).join(' '));
    return {
      segments,
      detectedLanguage: json.language ?? languageHint ?? 'en',
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'openai'),
        latencyMs: Date.now() - start,
        providerUsed: 'openai',
      },
    };
  }

  async summarizeMeeting(transcript: TranscriptSegment[], title?: string): Promise<SummaryResult> {
    const start = Date.now();
    const { data, tokens } = await this.chatJson<Partial<StructuredNotes>>(
      SUMMARY_SYSTEM_PROMPT,
      buildSummaryUserPrompt(transcript, title)
    );
    return {
      notes: normalizeStructuredNotes(data, 'openai'),
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'openai'),
        latencyMs: Date.now() - start,
        providerUsed: 'openai',
      },
    };
  }

  async extractActionItems(transcript: TranscriptSegment[]): Promise<ActionItemsResult> {
    const start = Date.now();
    const { data, tokens } = await this.chatJson<{ actionItems: ActionItem[] }>(
      'Extract explicit action items as JSON {"actionItems":[{"id","task","owner","deadline","completed":false,"timestampRef","priority"}]}. Use "Not specified" if owner or deadline is missing. Never fabricate.',
      buildSummaryUserPrompt(transcript)
    );
    return {
      actionItems: Array.isArray(data.actionItems) ? data.actionItems : [],
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'openai'),
        latencyMs: Date.now() - start,
        providerUsed: 'openai',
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
    const { data, tokens } = await this.chatJson<{ translations: Record<string, string> }>(
      'You are a precision multilingual translator. Return ONLY JSON: {"translations": {"<segmentId>": "<translatedText>"}}.',
      buildTranslationPrompt(targetLanguage, tone, JSON.stringify(payload))
    );

    const out: Record<string, TranslatedSegment> = {};
    for (const seg of segments) {
      out[seg.id] = {
        segmentId: seg.id,
        translatedText: data.translations?.[seg.id] ?? seg.text,
        providerUsed: 'openai',
      };
    }

    return {
      segments: out,
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'openai'),
        latencyMs: Date.now() - start,
        providerUsed: 'openai',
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
    const { data, tokens } = await this.chatJson<Partial<TranslatedNotes>>(
      'You are a precision multilingual translator. Return ONLY valid JSON matching the input keys.',
      buildTranslationPrompt(targetLanguage, tone, JSON.stringify(payload))
    );
    return {
      notes: normalizeTranslatedNotes(data, 'openai'),
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'openai'),
        latencyMs: Date.now() - start,
        providerUsed: 'openai',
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
    const { data, tokens } = await this.chatJson<{
      sentiment: 'positive' | 'neutral' | 'mixed' | 'tense';
      topics: string[];
    }>(
      'Analyze meeting transcript and return ONLY JSON: {"sentiment":"positive|neutral|mixed|tense","topics":["string"]}.',
      buildSummaryUserPrompt(transcript)
    );
    return {
      sentiment: data.sentiment ?? 'neutral',
      topics: Array.isArray(data.topics) ? data.topics : [],
      speakerTurns,
      wordCount,
      usage: {
        estimatedTokens: tokens,
        estimatedCostUsd: estimateCostUsd(tokens, 'openai'),
        latencyMs: Date.now() - start,
        providerUsed: 'openai',
      },
    };
  }
}
