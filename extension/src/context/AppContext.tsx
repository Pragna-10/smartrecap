import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEMO_MEETING } from '../../../shared/demoData';
import type { ExtensionSettings, MeetingRecord, ProviderStatusInfo } from '../../../shared/types';
import { apiClient } from '../services/apiClient';
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from '../storage/chromeStorage';
import { ensureDemoMeetingSeeded, listMeetings, purgeExpiredMeetings, saveMeeting } from '../storage/db';
import { ToastContainer, type ToastMessage } from '../components/ui';

interface AppContextValue {
  settings: ExtensionSettings;
  updateSettings: (partial: Partial<ExtensionSettings>) => Promise<void>;
  meetings: MeetingRecord[];
  activeMeeting: MeetingRecord | null;
  setActiveMeeting: (meeting: MeetingRecord | null) => void;
  saveAndRefreshMeeting: (meeting: MeetingRecord) => Promise<void>;
  refreshMeetings: () => Promise<void>;
  providerStatuses: ProviderStatusInfo[];
  backendOnline: boolean;
  refreshBackendStatus: () => Promise<void>;
  addToast: (type: ToastMessage['type'], message: string) => void;
  loading: boolean;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_SETTINGS);
  const [meetings, setMeetings] = useState<MeetingRecord[]>([]);
  const [activeMeeting, setActiveMeeting] = useState<MeetingRecord | null>(null);
  const [providerStatuses, setProviderStatuses] = useState<ProviderStatusInfo[]>([]);
  const [backendOnline, setBackendOnline] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [loading, setLoading] = useState(true);

  const addToast = useCallback((type: ToastMessage['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const refreshBackendStatus = useCallback(async (url?: string) => {
    const targetUrl = url ?? settings.backendUrl;
    try {
      const status = await apiClient.getProviderStatuses(targetUrl);
      setProviderStatuses(status.providers);
      setBackendOnline(true);
    } catch {
      setBackendOnline(false);
    }
  }, [settings.backendUrl]);

  const refreshMeetings = useCallback(async () => {
    const all = await listMeetings();
    setMeetings(all);
    setActiveMeeting((prev) => {
      if (!prev) return all[0] ?? DEMO_MEETING;
      return all.find((m) => m.id === prev.id) ?? all[0] ?? null;
    });
  }, []);

  const saveAndRefreshMeeting = useCallback(async (meeting: MeetingRecord) => {
    await saveMeeting(meeting);
    setActiveMeeting(meeting);
    const all = await listMeetings();
    setMeetings(all);
  }, []);

  const updateSettings = useCallback(async (partial: Partial<ExtensionSettings>) => {
    const next = await saveSettings(partial);
    setSettings(next);
    if (partial.backendUrl) {
      await refreshBackendStatus(partial.backendUrl);
    }
  }, [refreshBackendStatus]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
  }, [settings.theme]);

  useEffect(() => {
    (async () => {
      try {
        const loaded = await loadSettings();
        setSettings(loaded);
        await purgeExpiredMeetings(loaded.dataRetentionDays);
        await ensureDemoMeetingSeeded();
        const all = await listMeetings();
        setMeetings(all);
        setActiveMeeting(all[0] ?? DEMO_MEETING);
        await refreshBackendStatus(loaded.backendUrl);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <AppContext.Provider
      value={{
        settings,
        updateSettings,
        meetings,
        activeMeeting,
        setActiveMeeting,
        saveAndRefreshMeeting,
        refreshMeetings,
        providerStatuses,
        backendOnline,
        refreshBackendStatus,
        addToast,
        loading,
      }}
    >
      {children}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
