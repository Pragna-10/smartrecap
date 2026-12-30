import { config } from '../config.js';
import type { AIProviderName, TranscriptSegment } from '../../../shared/types.js';
import { type AnalysisResult, estimateTokens } from '../providers/base.js';
import { resolveProvider, runWithResilience, usageTracker } from './serviceHelper.js';

export async function analyzeTranscriptService(params: {
  transcript: TranscriptSegment[];
  providerName?: AIProviderName;
}): Promise<AnalysisResult> {
  const provider = resolveProvider(params.providerName, config.summaryProvider);
  const tokens = estimateTokens(params.transcript.map((s) => s.text).join(' '));
  usageTracker.checkAndConsume(tokens);
  return runWithResilience(provider, 'Transcript Analysis', () =>
    provider.analyzeTranscript(params.transcript)
  );
}
