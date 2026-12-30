import { config } from '../config.js';
import type { AIProviderName } from '../../../shared/types.js';
import { estimateTokens, type TranscriptionResult } from '../providers/base.js';
import { resolveProvider, runWithResilience, usageTracker } from './serviceHelper.js';

export async function transcribeAudioService(params: {
  audioBuffer: Buffer;
  mimeType: string;
  languageHint?: string;
  providerName?: AIProviderName;
}): Promise<TranscriptionResult> {
  const provider = resolveProvider(params.providerName, config.sttProvider);
  usageTracker.checkAndConsume(estimateTokens(params.audioBuffer.length.toString()) + 50);
  return runWithResilience(provider, 'Speech-to-Text Transcription', () =>
    provider.transcribeAudio(params.audioBuffer, params.mimeType, params.languageHint)
  );
}
