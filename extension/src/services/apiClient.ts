import type {
  ActionItem,
  AIProviderName,
  ApiUsageEstimate,
  ProviderStatusInfo,
  StructuredNotes,
  TranscriptSegment,
  TranslatedNotes,
  TranslatedSegment,
  TranslationTone,
} from '../../../shared/types';

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 0,
    public readonly code: string = 'NETWORK_ERROR'
  ) {
    super(message);
    this.name = 'ApiClientError';
  }
}

async function fetchJson<T>(
  baseUrl: string,
  path: string,
  init: RequestInit = {},
  timeoutMs = 30000
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}${path}`, {
      ...init,
      signal: controller.signal,
    });
    const text = await res.text();
    const data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
    if (!res.ok) {
      throw new ApiClientError(
        (data.error as string) || `Request failed (${res.status})`,
        res.status,
        (data.code as string) || 'API_ERROR'
      );
    }
    return data as T;
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ApiClientError('Request timed out', 504, 'TIMEOUT');
    }
    throw new ApiClientError(
      err instanceof Error ? err.message : 'Backend unreachable',
      0,
      'BACKEND_UNREACHABLE'
    );
  } finally {
    clearTimeout(timer);
  }
}

export const apiClient = {
  async checkHealth(baseUrl: string) {
    return fetchJson<{ ok: boolean; service: string; usage: { tokensUsedToday: number; dailyLimit: number } }>(
      baseUrl,
      '/api/health',
      {},
      5000
    );
  },

  async getProviderStatuses(baseUrl: string) {
    return fetchJson<{ providers: ProviderStatusInfo[]; usage: { tokensUsedToday: number; dailyLimit: number } }>(
      baseUrl,
      '/api/providers/status',
      {},
      5000
    );
  },

  async transcribeAudio(
    baseUrl: string,
    audioBlob: Blob,
    languageHint: string,
    provider?: AIProviderName
  ) {
    const form = new FormData();
    form.append('audio', audioBlob, 'meeting.webm');
    form.append('languageHint', languageHint);
    if (provider) form.append('provider', provider);

    return fetchJson<{
      segments: TranscriptSegment[];
      detectedLanguage: string;
      usage: ApiUsageEstimate;
    }>(baseUrl, '/api/transcribe', {
      method: 'POST',
      body: form,
    });
  },

  async summarizeMeeting(
    baseUrl: string,
    transcript: TranscriptSegment[],
    title: string,
    provider?: AIProviderName
  ) {
    return fetchJson<{ notes: StructuredNotes; usage: ApiUsageEstimate }>(
      baseUrl,
      '/api/summarize',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, title, provider }),
      }
    );
  },

  async extractActionItems(
    baseUrl: string,
    transcript: TranscriptSegment[],
    provider?: AIProviderName
  ) {
    return fetchJson<{ actionItems: ActionItem[]; usage: ApiUsageEstimate }>(
      baseUrl,
      '/api/actions',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, provider }),
      }
    );
  },

  async analyzeTranscript(
    baseUrl: string,
    transcript: TranscriptSegment[],
    provider?: AIProviderName
  ) {
    return fetchJson<{
      sentiment: 'positive' | 'neutral' | 'mixed' | 'tense';
      topics: string[];
      speakerTurns: Record<string, number>;
      wordCount: number;
      usage: ApiUsageEstimate;
    }>(baseUrl, '/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ transcript, provider }),
    });
  },

  async translateSegments(
    baseUrl: string,
    segments: TranscriptSegment[],
    targetLanguage: string,
    tone: TranslationTone,
    provider?: AIProviderName,
    fallbackProvider?: AIProviderName
  ) {
    return fetchJson<{ segments: Record<string, TranslatedSegment>; usage: ApiUsageEstimate }>(
      baseUrl,
      '/api/translate/segments',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ segments, targetLanguage, tone, provider, fallbackProvider }),
      }
    );
  },

  async translateNotes(
    baseUrl: string,
    notes: StructuredNotes,
    targetLanguage: string,
    tone: TranslationTone,
    provider?: AIProviderName,
    fallbackProvider?: AIProviderName
  ) {
    return fetchJson<{ notes: TranslatedNotes; usage: ApiUsageEstimate }>(
      baseUrl,
      '/api/translate/notes',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes, targetLanguage, tone, provider, fallbackProvider }),
      }
    );
  },
};
