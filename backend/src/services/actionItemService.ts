import { config } from '../config.js';
import type { AIProviderName, TranscriptSegment } from '../../../shared/types.js';
import { type ActionItemsResult, estimateTokens } from '../providers/base.js';
import { resolveProvider, runWithResilience, usageTracker } from './serviceHelper.js';

export async function extractActionItemsService(params: {
  transcript: TranscriptSegment[];
  providerName?: AIProviderName;
}): Promise<ActionItemsResult> {
  const provider = resolveProvider(params.providerName, config.summaryProvider);
  const tokens = estimateTokens(params.transcript.map((s) => s.text).join(' '));
  usageTracker.checkAndConsume(tokens);
  return runWithResilience(provider, 'Action Item Extraction', () =>
    provider.extractActionItems(params.transcript)
  );
}
