import type {
  ActionItem,
  AIProviderName,
  ApiUsageEstimate,
  StructuredNotes,
  TranscriptSegment,
  TranslatedNotes,
  TranslatedSegment,
  TranslationTone,
} from '../../../shared/types.js';

export interface TranscriptionResult {
  segments: TranscriptSegment[];
  detectedLanguage: string;
  usage: ApiUsageEstimate;
}

export interface SummaryResult {
  notes: StructuredNotes;
  usage: ApiUsageEstimate;
}

export interface ActionItemsResult {
  actionItems: ActionItem[];
  usage: ApiUsageEstimate;
}

export interface TranslateSegmentsResult {
  segments: Record<string, TranslatedSegment>;
  usage: ApiUsageEstimate;
}

export interface TranslateNotesResult {
  notes: TranslatedNotes;
  usage: ApiUsageEstimate;
}

export interface AnalysisResult {
  sentiment: 'positive' | 'neutral' | 'mixed' | 'tense';
  topics: string[];
  speakerTurns: Record<string, number>;
  wordCount: number;
  usage: ApiUsageEstimate;
}

export interface AIProvider {
  readonly name: AIProviderName;
  isConfigured(): boolean;
  supportsLanguage?(languageCode: string): boolean;
  transcribeAudio(
    audioBuffer: Buffer,
    mimeType: string,
    languageHint?: string
  ): Promise<TranscriptionResult>;
  summarizeMeeting(transcript: TranscriptSegment[], title?: string): Promise<SummaryResult>;
  extractActionItems(transcript: TranscriptSegment[]): Promise<ActionItemsResult>;
  translateSegments(
    segments: TranscriptSegment[],
    targetLanguage: string,
    tone: TranslationTone
  ): Promise<TranslateSegmentsResult>;
  translateNotes(
    notes: StructuredNotes,
    targetLanguage: string,
    tone: TranslationTone
  ): Promise<TranslateNotesResult>;
  analyzeTranscript(transcript: TranscriptSegment[]): Promise<AnalysisResult>;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly provider: AIProviderName,
    public readonly statusCode: number = 500,
    public readonly code: string = 'PROVIDER_ERROR',
    public readonly retryable: boolean = false
  ) {
    super(message);
    this.name = 'ProviderError';
  }
}

export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export function estimateCostUsd(tokens: number, provider: AIProviderName): number {
  if (provider === 'demo') return 0;
  // Conservative blended per-1M token estimate for budgeting display
  const perMillionUsd = provider === 'anthropic' ? 3.0 : provider === 'openai' ? 0.6 : 0.35;
  return Number(((tokens / 1_000_000) * perMillionUsd).toFixed(6));
}

export class UsageTracker {
  private dateKey = new Date().toISOString().slice(0, 10);
  private tokensUsedToday = 0;

  constructor(private readonly dailyLimit: number) {}

  private rolloverIfNeeded() {
    const today = new Date().toISOString().slice(0, 10);
    if (today !== this.dateKey) {
      this.dateKey = today;
      this.tokensUsedToday = 0;
    }
  }

  checkAndConsume(tokens: number): void {
    this.rolloverIfNeeded();
    if (this.tokensUsedToday + tokens > this.dailyLimit) {
      throw new ProviderError(
        `Daily token limit (${this.dailyLimit}) exceeded. Try again tomorrow or raise DAILY_TOKEN_LIMIT.`,
        'demo',
        429,
        'USAGE_LIMIT_EXCEEDED',
        false
      );
    }
    this.tokensUsedToday += tokens;
  }

  getStats() {
    this.rolloverIfNeeded();
    return {
      date: this.dateKey,
      tokensUsedToday: this.tokensUsedToday,
      dailyLimit: this.dailyLimit,
    };
  }
}

export async function withTimeoutAndRetry<T>(
  operation: () => Promise<T>,
  options: { timeoutMs: number; maxRetries: number; provider: AIProviderName; label: string }
): Promise<T> {
  let attempt = 0;
  let lastError: unknown;

  while (attempt <= options.maxRetries) {
    try {
      const result = await Promise.race([
        operation(),
        new Promise<never>((_, reject) =>
          setTimeout(
            () =>
              reject(
                new ProviderError(
                  `${options.label} timed out after ${options.timeoutMs}ms`,
                  options.provider,
                  504,
                  'TIMEOUT',
                  true
                )
              ),
            options.timeoutMs
          )
        ),
      ]);
      return result;
    } catch (err) {
      lastError = err;
      const isRetryable =
        err instanceof ProviderError ? err.retryable : true;
      if (!isRetryable || attempt >= options.maxRetries) {
        break;
      }
      const backoffMs = Math.min(2000, 300 * 2 ** attempt);
      await new Promise((r) => setTimeout(r, backoffMs));
      attempt += 1;
    }
  }

  if (lastError instanceof ProviderError) {
    throw lastError;
  }
  throw new ProviderError(
    lastError instanceof Error ? lastError.message : 'Unknown provider error',
    options.provider,
    502,
    'UPSTREAM_ERROR',
    false
  );
}
