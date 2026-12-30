import type {
  AIProviderName,
  StructuredNotes,
  TranscriptSegment,
  TranslationTone,
} from '../../../shared/types.js';
import {
  estimateTokens,
  type TranslateNotesResult,
  type TranslateSegmentsResult,
} from '../providers/base.js';
import { resolveTranslationProvider, runWithResilience, usageTracker } from './serviceHelper.js';

export async function translateSegmentsService(params: {
  segments: TranscriptSegment[];
  targetLanguage: string;
  tone: TranslationTone;
  providerName?: AIProviderName;
  fallbackProviderName?: AIProviderName;
}): Promise<TranslateSegmentsResult> {
  const { provider, isFallback, warning } = resolveTranslationProvider(
    params.providerName,
    params.fallbackProviderName,
    params.targetLanguage
  );
  const tokens = estimateTokens(params.segments.map((s) => s.text).join(' '));
  usageTracker.checkAndConsume(tokens);

  const result = await runWithResilience(provider, `Translate Segments (${params.targetLanguage})`, () =>
    provider.translateSegments(params.segments, params.targetLanguage, params.tone)
  );

  if (isFallback || warning) {
    result.usage.isFallback = true;
    for (const key of Object.keys(result.segments)) {
      result.segments[key] = {
        ...result.segments[key],
        isFallback: true,
        warning: warning ?? result.segments[key].warning,
      };
    }
  }
  return result;
}

export async function translateNotesService(params: {
  notes: StructuredNotes;
  targetLanguage: string;
  tone: TranslationTone;
  providerName?: AIProviderName;
  fallbackProviderName?: AIProviderName;
}): Promise<TranslateNotesResult> {
  const { provider, isFallback, warning } = resolveTranslationProvider(
    params.providerName,
    params.fallbackProviderName,
    params.targetLanguage
  );
  const tokens = estimateTokens(params.notes.executiveSummary);
  usageTracker.checkAndConsume(tokens);

  const result = await runWithResilience(provider, `Translate Notes (${params.targetLanguage})`, () =>
    provider.translateNotes(params.notes, params.targetLanguage, params.tone)
  );

  if (isFallback || warning) {
    result.usage.isFallback = true;
    result.notes.isFallback = true;
    result.notes.warning = warning ?? result.notes.warning;
  }
  return result;
}
