import React, { useState } from 'react';
import {
  Cpu,
  Database,
  Moon,
  RefreshCw,
  Shield,
  Sliders,
  Sun,
  Trash2,
} from 'lucide-react';
import { DEMO_MEETING } from '../../../shared/demoData';
import type { AIProviderName, TranslationMode, TranslationTone } from '../../../shared/types';
import { useApp } from '../context/AppContext';
import { clearAllMeetings, saveMeeting } from '../storage/db';
import { LanguageSelector } from './LanguageSelector';
import { Badge, Button, Card, Input } from './ui';

type SettingsSection = 'general' | 'providers' | 'privacy';

export const SettingsViews: React.FC<{ initialTab?: SettingsSection }> = ({
  initialTab = 'general',
}) => {
  const {
    settings,
    updateSettings,
    providerStatuses,
    backendOnline,
    refreshBackendStatus,
    refreshMeetings,
    addToast,
  } = useApp();
  const [tab, setTab] = useState<SettingsSection>(initialTab);
  const [backendUrlInput, setBackendUrlInput] = useState(settings.backendUrl);

  const handleSaveBackendUrl = async () => {
    await updateSettings({ backendUrl: backendUrlInput.trim() || 'http://localhost:4310' });
    addToast('success', 'Backend URL updated.');
  };

  const handleResetDemo = async () => {
    await saveMeeting(DEMO_MEETING);
    await refreshMeetings();
    addToast('success', 'Demo meeting restored.');
  };

  const handleClearAll = async () => {
    await clearAllMeetings();
    await refreshMeetings();
    addToast('info', 'All local meetings deleted from IndexedDB.');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={tab === 'general' ? 'primary' : 'secondary'}
          onClick={() => setTab('general')}
        >
          <Sliders className="w-3.5 h-3.5" />
          General Settings
        </Button>
        <Button
          size="sm"
          variant={tab === 'providers' ? 'primary' : 'secondary'}
          onClick={() => setTab('providers')}
        >
          <Cpu className="w-3.5 h-3.5" />
          AI Provider Config
        </Button>
        <Button
          size="sm"
          variant={tab === 'privacy' ? 'primary' : 'secondary'}
          onClick={() => setTab('privacy')}
        >
          <Shield className="w-3.5 h-3.5" />
          Privacy & Data Management
        </Button>
      </div>

      {/* Screen 10: General Settings */}
      {tab === 'general' && (
        <Card className="p-5 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-navy-900 dark:text-slate-100">Appearance</h3>
              <p className="text-xs text-slate-500">Switch between Light and Dark themes.</p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })
              }
            >
              {settings.theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" /> Dark Mode
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" /> Light Mode
                </>
              )}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <LanguageSelector
              label="Default Original Language"
              selectedCodes={[settings.defaultOriginalLanguage]}
              onChange={(codes) =>
                updateSettings({ defaultOriginalLanguage: codes[0] ?? 'en' })
              }
              maxSelection={1}
            />
            <LanguageSelector
              label="Default Translation Languages (up to 3)"
              selectedCodes={settings.defaultTranslationLanguages}
              onChange={(codes) => updateSettings({ defaultTranslationLanguages: codes })}
              excludeCode={settings.defaultOriginalLanguage}
              maxSelection={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Default Translation Tone
              </label>
              <select
                value={settings.defaultTranslationTone}
                onChange={(e) =>
                  updateSettings({ defaultTranslationTone: e.target.value as TranslationTone })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 px-3 py-2 text-xs text-navy-900 dark:text-slate-100"
              >
                <option value="formal">Formal</option>
                <option value="conversational">Conversational</option>
                <option value="business_professional">Business Professional</option>
                <option value="simple">Simple Language</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Default Translation View Mode
              </label>
              <select
                value={settings.defaultTranslationMode}
                onChange={(e) =>
                  updateSettings({ defaultTranslationMode: e.target.value as TranslationMode })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 px-3 py-2 text-xs text-navy-900 dark:text-slate-100"
              >
                <option value="side_by_side">Side-by-Side</option>
                <option value="full_transcript">Full Transcript</option>
                <option value="smart_notes">Smart Notes</option>
                <option value="live_captions">Live Captions</option>
              </select>
            </div>
          </div>
        </Card>
      )}

      {/* Screen 11: AI Provider Configuration */}
      {tab === 'providers' && (
        <Card className="p-5 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
                Backend API & AI Providers
              </h3>
              <p className="text-xs text-slate-500">
                API keys are stored securely in backend <code>.env</code>, never in the extension
                bundle.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={backendOnline ? 'success' : 'danger'}>
                {backendOnline ? 'Backend Online' : 'Backend Offline (Demo Fallback)'}
              </Badge>
              <Button size="sm" variant="secondary" onClick={() => refreshBackendStatus()}>
                <RefreshCw className="w-3.5 h-3.5" />
                Check
              </Button>
            </div>
          </div>

          <div className="flex gap-2">
            <Input
              value={backendUrlInput}
              onChange={(e) => setBackendUrlInput(e.target.value)}
              placeholder="http://localhost:4310"
            />
            <Button size="sm" onClick={handleSaveBackendUrl}>
              Save URL
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(
              [
                ['sttProvider', 'Speech-to-Text Provider'],
                ['summaryProvider', 'Summarization & Actions Provider'],
                ['translationProvider', 'Primary Translation Provider'],
                ['fallbackTranslationProvider', 'Fallback Translation Provider'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  {label}
                </label>
                <select
                  value={settings[key]}
                  onChange={(e) =>
                    updateSettings({ [key]: e.target.value as AIProviderName })
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 px-3 py-2 text-xs text-navy-900 dark:text-slate-100"
                >
                  <option value="demo">Demo / Offline</option>
                  <option value="openai">OpenAI (Whisper + GPT-4o-mini)</option>
                  <option value="anthropic">Anthropic (Claude)</option>
                  <option value="google">Google Gemini</option>
                </select>
              </div>
            ))}
          </div>

          {providerStatuses.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-semibold text-slate-500">Backend Key Status</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {providerStatuses.map((p) => (
                  <div
                    key={p.provider}
                    className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-navy-900 dark:text-slate-100">{p.label}</span>
                    <Badge variant={p.configured ? 'success' : 'default'}>
                      {p.configured ? 'Configured' : 'No Key'}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Screen 12: Privacy & Data Management */}
      {tab === 'privacy' && (
        <Card className="p-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
              Privacy, Consent & Retention
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              SmartRecap stores meeting transcripts and notes locally in IndexedDB. Audio is only
              captured after explicit user action and consent.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Local Data Retention (Days)
              </label>
              <select
                value={settings.dataRetentionDays}
                onChange={(e) =>
                  updateSettings({ dataRetentionDays: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-950 px-3 py-2 text-xs text-navy-900 dark:text-slate-100"
              >
                <option value={7}>7 days</option>
                <option value={30}>30 days</option>
                <option value={90}>90 days</option>
                <option value={365}>365 days</option>
                <option value={0}>Keep indefinitely</option>
              </select>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoDeleteAudioAfterTranscription}
                onChange={(e) =>
                  updateSettings({ autoDeleteAudioAfterTranscription: e.target.checked })
                }
                className="rounded border-slate-300 text-brand-600"
              />
              Discard raw audio buffer immediately after transcription
            </label>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-3">
            <Button size="sm" variant="secondary" onClick={handleResetDemo}>
              <Database className="w-3.5 h-3.5" />
              Restore Demo Meeting
            </Button>
            <Button size="sm" variant="danger" onClick={handleClearAll}>
              <Trash2 className="w-3.5 h-3.5" />
              Delete All Local Meetings
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
