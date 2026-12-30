import { config } from '../config.js';
import { getLanguageByCode } from '../../../shared/languages.js';
import type { AIProviderName } from '../../../shared/types.js';
import {
  type AIProvider,
  ProviderError,
  UsageTracker,
  withTimeoutAndRetry,
} from '../providers/base.js';
import { getProvider } from '../providers/registry.js';

export const usageTracker = new UsageTracker(config.dailyTokenLimit);

export function resolveProvider(
  requested: AIProviderName | undefined,
  defaultProvider: AIProviderName
): AIProvider {
  const chosen = requested ?? defaultProvider;
  const provider = getProvider(chosen);
  if (!provider.isConfigured()) {
    throw new ProviderError(
      `Provider "${chosen}" is not configured. Set its API key in backend .env or switch to Demo mode.`,
      chosen,
      400,
      'PROVIDER_NOT_CONFIGURED',
      false
    );
  }
  return provider;
}

export function resolveTranslationProvider(
  requested: AIProviderName | undefined,
  fallbackRequested: AIProviderName | undefined,
  targetLanguage: string
): { provider: AIProvider; isFallback: boolean; warning?: string } {
  const lang = getLanguageByCode(targetLanguage);
  const primaryName = requested ?? config.translationProvider;
  const fallbackName = fallbackRequested ?? config.fallbackTranslationProvider;

  const primary = getProvider(primaryName);
  if (!primary.isConfigured()) {
    const fb = getProvider(fallbackName);
    if (fb.isConfigured()) {
      return {
        provider: fb,
        isFallback: true,
        warning: `Primary translation provider "${primaryName}" is not configured; using fallback "${fallbackName}".`,
      };
    }
    throw new ProviderError(
      `Neither primary ("${primaryName}") nor fallback ("${fallbackName}") translation provider is configured.`,
      primaryName,
      400,
      'PROVIDER_NOT_CONFIGURED',
      false
    );
  }

  if (lang && lang.providerSupport === 'fallback_only' && primaryName !== 'demo') {
    const fb = getProvider(fallbackName);
    if (fb.isConfigured()) {
      return {
        provider: fb,
        isFallback: true,
        warning: `${lang.name} (${lang.code}) has limited primary provider support; routed to fallback provider "${fallbackName}".`,
      };
    }
  }

  return { provider: primary, isFallback: false };
}

export async function runWithResilience<T>(
  provider: AIProvider,
  label: string,
  fn: () => Promise<T>
): Promise<T> {
  return withTimeoutAndRetry(fn, {
    timeoutMs: config.requestTimeoutMs,
    maxRetries: config.maxRetries,
    provider: provider.name,
    label,
  });
}
