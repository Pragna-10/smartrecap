import type { LanguageOption } from './types.js';

/**
 * Canonical language registry for SmartRecap.
 *
 * Strict language separation rules:
 * - Swiss German (`gsw`) is a distinct language from Standard German (`de-DE`).
 * - Scottish Gaelic (`gd`) is a distinct Celtic language from Scots (`sco`).
 * - Never silently substitute one language for another.
 */
export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    regionGroup: 'Default',
    regionalVariant: 'International / US & UK',
    providerSupport: 'full',
    availabilityNote: 'Full support across all AI providers.',
  },
  // Indian Languages
  {
    code: 'bn',
    name: 'Bengali',
    nativeName: 'বাংলা',
    regionGroup: 'Indian',
    regionalVariant: 'India & Bangladesh',
    providerSupport: 'full',
    availabilityNote: 'Supported by major LLM and translation providers.',
  },
  {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    regionGroup: 'Indian',
    regionalVariant: 'India',
    providerSupport: 'full',
    availabilityNote: 'Full support across all AI providers.',
  },
  // European Languages
  {
    code: 'de-DE',
    name: 'German',
    nativeName: 'Deutsch',
    regionGroup: 'European',
    regionalVariant: 'Standard German (Germany)',
    providerSupport: 'full',
    availabilityNote: 'Full support. Distinct from Swiss German (gsw).',
  },
  {
    code: 'gsw',
    name: 'Swiss German',
    nativeName: 'Schwiizerdütsch',
    regionGroup: 'European',
    regionalVariant: 'Switzerland (Alemannic)',
    providerSupport: 'partial',
    availabilityNote:
      'Limited STT/MT support. Uses configured fallback translation provider; never silently substituted with Standard German (de-DE).',
  },
  {
    code: 'fr-CH',
    name: 'Swiss French',
    nativeName: 'Français suisse',
    regionGroup: 'European',
    regionalVariant: 'Romandy, Switzerland',
    providerSupport: 'full',
    availabilityNote: 'Supported with Swiss regional vocabulary & numbering conventions.',
  },
  {
    code: 'it-CH',
    name: 'Swiss Italian',
    nativeName: 'Italiano svizzero',
    regionGroup: 'European',
    regionalVariant: 'Ticino & Graubünden, Switzerland',
    providerSupport: 'full',
    availabilityNote: 'Supported with Swiss Italian regional conventions.',
  },
  {
    code: 'rm',
    name: 'Romansh',
    nativeName: 'Rumantsch',
    regionGroup: 'European',
    regionalVariant: 'Graubünden, Switzerland',
    providerSupport: 'fallback_only',
    availabilityNote:
      'Low-resource language. Limited provider support; routes to configured fallback provider when primary provider lacks support.',
  },
  {
    code: 'fr-FR',
    name: 'French',
    nativeName: 'Français',
    regionGroup: 'European',
    regionalVariant: 'France',
    providerSupport: 'full',
    availabilityNote: 'Full support across all AI providers.',
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    regionGroup: 'European',
    regionalVariant: 'Spain & International',
    providerSupport: 'full',
    availabilityNote: 'Full support across all AI providers.',
  },
  {
    code: 'gd',
    name: 'Scottish Gaelic',
    nativeName: 'Gàidhlig',
    regionGroup: 'European',
    regionalVariant: 'Scotland (Gaelic)',
    providerSupport: 'partial',
    availabilityNote:
      'Limited provider support. Distinct Celtic language from Scots (sco); uses fallback provider if primary lacks support.',
  },
  {
    code: 'sco',
    name: 'Scots',
    nativeName: 'Scots',
    regionGroup: 'European',
    regionalVariant: 'Scotland (Lowland Scots)',
    providerSupport: 'fallback_only',
    availabilityNote:
      'Limited provider support. Distinct Germanic language from Scottish Gaelic (gd); uses fallback provider when needed.',
  },
];

export const MAX_SIMULTANEOUS_TRANSLATION_LANGUAGES = 3;

export function getLanguageByCode(code: string): LanguageOption | undefined {
  return SUPPORTED_LANGUAGES.find((lang) => lang.code === code);
}

export function getLanguageLabel(code: string): string {
  const found = getLanguageByCode(code);
  return found ? `${found.name} (${found.nativeName})` : code;
}

/**
 * Ensures distinct language identity is never collapsed.
 */
export function isDistinctRegionalVariant(codeA: string, codeB: string): boolean {
  return codeA !== codeB;
}
