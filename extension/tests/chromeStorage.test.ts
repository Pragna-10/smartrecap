import { describe, expect, it, beforeEach } from 'vitest';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../src/storage/chromeStorage';

describe('chromeStorage settings persistence', () => {
  beforeEach(() => {
    const store: Record<string, string> = {};
    Object.defineProperty(globalThis, 'localStorage', {
      value: {
        getItem: (k: string) => store[k] ?? null,
        setItem: (k: string, v: string) => {
          store[k] = v;
        },
        removeItem: (k: string) => {
          delete store[k];
        },
      },
      configurable: true,
    });
  });

  it('returns default settings initially', async () => {
    const s = await loadSettings();
    expect(s.theme).toBe(DEFAULT_SETTINGS.theme);
    expect(s.sttProvider).toBe('demo');
  });

  it('persists updated settings across loads', async () => {
    await saveSettings({ theme: 'dark', dataRetentionDays: 30 });
    const s = await loadSettings();
    expect(s.theme).toBe('dark');
    expect(s.dataRetentionDays).toBe(30);
  });
});
