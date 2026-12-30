import { config } from '../config.js';
import type { AIProviderName, TranscriptSegment } from '../../../shared/types.js';
import { estimateTokens, type SummaryResult } from '../providers/base.js';
import { resolveProvider, runWithResilience, usageTracker } from './serviceHelper.js';

export async function summarizeMeetingService(params: {
  transcript: TranscriptSegment[];
  title?: string;
  providerName?: AIProviderName;
}): Promise<SummaryResult> {
  const provider = resolveProvider(params.providerName, config.summaryProvider);
  const tokens = estimateTokens(params.transcript.map((s) => s.text).join(' '));
  usageTracker.checkAndConsume(tokens);
  return runWithResilience(provider, 'Meeting Summarization', () =>
    provider.summarizeMeeting(params.transcript, params.title)
  );
}
