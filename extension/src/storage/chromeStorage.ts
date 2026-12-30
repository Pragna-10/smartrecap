import type { ExtensionSettings } from '../../../shared/types';

const SETTINGS_KEY = 'smartrecap_settings';

export const DEFAULT_SETTINGS: ExtensionSettings = {
  theme: 'light',
  onboardingCompleted: false,
  backendUrl: 'http://localhost:4310',
  defaultOriginalLanguage: 'en',
  defaultTranslationLanguages: ['bn', 'de-DE'],
  defaultTranslationTone: 'business_professional',
  defaultTranslationMode: 'side_by_side',
  sttProvider: 'demo',
  summaryProvider: 'demo',
  translationProvider: 'demo',
  fallbackTranslationProvider: 'demo',
  dataRetentionDays: 90,
  autoDeleteAudioAfterTranscription: true,
  showDemoBanner: true,
};

function hasChromeStorage(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome.storage?.local);
}

export async function loadSettings(): Promise<ExtensionSettings> {
  if (hasChromeStorage()) {
    const res = await chrome.storage.local.get(SETTINGS_KEY);
    return { ...DEFAULT_SETTINGS, ...(res[SETTINGS_KEY] as Partial<ExtensionSettings> | undefined) };
  }
  if (typeof localStorage !== 'undefined') {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<ExtensionSettings>) };
    }
  }
  return { ...DEFAULT_SETTINGS };
}

export async function saveSettings(partial: Partial<ExtensionSettings>): Promise<ExtensionSettings> {
  const current = await loadSettings();
  const next = { ...current, ...partial };
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [SETTINGS_KEY]: next });
  } else if (typeof localStorage !== 'undefined') {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  }
  return next;
}
