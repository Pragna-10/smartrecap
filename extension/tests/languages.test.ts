import { describe, expect, it } from 'vitest';
import {
  getLanguageByCode,
  isDistinctRegionalVariant,
  MAX_SIMULTANEOUS_TRANSLATION_LANGUAGES,
  SUPPORTED_LANGUAGES,
} from '../../shared/languages';

describe('Multilingual Language Registry', () => {
  it('supports all required Indian, European, and English languages', () => {
    const requiredCodes = [
      'en',
      'bn',
      'hi',
      'de-DE',
      'gsw',
      'fr-CH',
      'it-CH',
      'rm',
      'fr-FR',
      'es',
      'gd',
      'sco',
    ];
    for (const code of requiredCodes) {
      expect(getLanguageByCode(code)).toBeDefined();
    }
    expect(SUPPORTED_LANGUAGES.length).toBeGreaterThanOrEqual(12);
  });

  it('keeps Swiss German (gsw) strictly separate from Standard German (de-DE)', () => {
    const gsw = getLanguageByCode('gsw');
    const de = getLanguageByCode('de-DE');
    expect(gsw?.name).toBe('Swiss German');
    expect(de?.name).toBe('German');
    expect(isDistinctRegionalVariant('gsw', 'de-DE')).toBe(true);
    expect(gsw?.providerSupport).toBe('partial');
  });

  it('keeps Scottish Gaelic (gd) strictly separate from Scots (sco)', () => {
    const gd = getLanguageByCode('gd');
    const sco = getLanguageByCode('sco');
    expect(gd?.name).toBe('Scottish Gaelic');
    expect(sco?.name).toBe('Scots');
    expect(isDistinctRegionalVariant('gd', 'sco')).toBe(true);
  });

  it('enforces max 3 simultaneous translation languages', () => {
    expect(MAX_SIMULTANEOUS_TRANSLATION_LANGUAGES).toBe(3);
  });
});
