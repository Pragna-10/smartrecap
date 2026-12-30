import type { AIProviderName } from '../../../shared/types.js';
import { AnthropicProvider } from './anthropic.js';
import type { AIProvider } from './base.js';
import { DemoProvider } from './demo.js';
import { GoogleGeminiProvider } from './google.js';
import { OpenAIProvider } from './openai.js';

const providers: Record<AIProviderName, AIProvider> = {
  demo: new DemoProvider(),
  openai: new OpenAIProvider(),
  anthropic: new AnthropicProvider(),
  google: new GoogleGeminiProvider(),
};

export function getProvider(name: AIProviderName): AIProvider {
  return providers[name] ?? providers.demo;
}
