import dotenv from 'dotenv';
import type { AIProviderName, ProviderStatusInfo } from '../../shared/types.js';

dotenv.config();

function parseProvider(value: string | undefined, fallback: AIProviderName): AIProviderName {
  if (value === 'openai' || value === 'anthropic' || value === 'google' || value === 'demo') {
    return value;
  }
  return fallback;
}

export const config = {
  port: Number(process.env.PORT ?? 4310),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  corsOrigin: process.env.CORS_ORIGIN ?? '*',
  sttProvider: parseProvider(process.env.STT_PROVIDER, 'demo'),
  summaryProvider: parseProvider(process.env.SUMMARY_PROVIDER, 'demo'),
  translationProvider: parseProvider(process.env.TRANSLATION_PROVIDER, 'demo'),
  fallbackTranslationProvider: parseProvider(process.env.FALLBACK_TRANSLATION_PROVIDER, 'demo'),
  requestTimeoutMs: Number(process.env.REQUEST_TIMEOUT_MS ?? 30000),
  maxRetries: Number(process.env.MAX_RETRIES ?? 2),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60000),
  rateLimitMaxRequests: Number(process.env.RATE_LIMIT_MAX_REQUESTS ?? 60),
  dailyTokenLimit: Number(process.env.DAILY_TOKEN_LIMIT ?? 500000),
  openaiApiKey: process.env.OPENAI_API_KEY ?? '',
  openaiSttModel: process.env.OPENAI_STT_MODEL ?? 'whisper-1',
  openaiLlmModel: process.env.OPENAI_LLM_MODEL ?? 'gpt-4o-mini',
  anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? '',
  anthropicModel: process.env.ANTHROPIC_MODEL ?? 'claude-3-5-sonnet-latest',
  googleApiKey: process.env.GOOGLE_API_KEY ?? '',
  googleModel: process.env.GOOGLE_MODEL ?? 'gemini-2.0-flash',
};

export function getProviderStatuses(): ProviderStatusInfo[] {
  return [
    {
      provider: 'demo',
      configured: true,
      label: 'Demo / Offline Provider (No API key required)',
      capabilities: ['stt', 'summary', 'translation', 'actions'],
    },
    {
      provider: 'openai',
      configured: Boolean(config.openaiApiKey.trim()),
      label: `OpenAI (${config.openaiSttModel} / ${config.openaiLlmModel})`,
      capabilities: ['stt', 'summary', 'translation', 'actions'],
    },
    {
      provider: 'anthropic',
      configured: Boolean(config.anthropicApiKey.trim()),
      label: `Anthropic (${config.anthropicModel})`,
      capabilities: ['summary', 'translation', 'actions'],
    },
    {
      provider: 'google',
      configured: Boolean(config.googleApiKey.trim()),
      label: `Google Gemini (${config.googleModel})`,
      capabilities: ['stt', 'summary', 'translation', 'actions'],
    },
  ];
}
